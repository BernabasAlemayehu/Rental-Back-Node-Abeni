import { Request, Response } from "express";
import { validationResult } from 'express-validator/'
import { Claim, LoginRequest, RegisterRequest, RoleData, UserSession } from "../types";
import { User } from "../models/user";
import bcrypt from 'bcrypt'
import { UserRole } from "../models/userRole";
import { Role } from "../models/role";
import { RoleClaim } from "../models/roleClaim";
import { Op } from "sequelize";
import { Staff } from "../models/staff";
import { checkSubscriptionLimit } from "./subscriptionController";

declare module "express-session" {
    interface SessionData{
        user: UserSession,
        logged_in: boolean
    }
}

const login = async (req: Request<{}, {}, LoginRequest>, res: Response) => {
    const errors = validationResult(req)

    if(!errors.isEmpty())
      return res.status(400).send(errors.formatWith(err => `${err.msg}`).array())

    const emailorPhone = req.body.emailorPhone;

    console.log(`--------${emailorPhone} user logging in-------------`);

    const password = req.body.password;
    const fetchUser = await User.findOne({
        where: { userName: emailorPhone },
        include: [
            {
              model: UserRole,
              include: [{ model: Role, include: [{ model: RoleClaim }] }],
            },
            {
              model: Staff, attributes: { exclude: ['UserId'] }
            }
        ],
    });

    if (fetchUser && bcrypt.compareSync(password, fetchUser.dataValues.password)) {
        const roleData: RoleData[] = [];
        for (let i = 0; i < fetchUser.UserRoles.length; i++) {
            const element = fetchUser.UserRoles[i];
            var claims: Claim[] = [];
            
            for (let j = 0; j < element.Role.RoleClaims.length; j++) {
                const el = element.Role.RoleClaims[j];
                    claims.push({
                    value: el.value,
                });
            }

            roleData.push({
              id: element.Role.dataValues.id,
              name: element.Role.dataValues.name,
              claims: claims
            });
        }

        req.session.logged_in = true;
        req.session.user = {
            id: fetchUser.dataValues.id,
            userName: fetchUser.dataValues.userName,
            ownerId: fetchUser.dataValues.ownerId,
            roles: roleData,
            staff: fetchUser.Staff
        };

        res.send("Logged In Successfully");
    } else {
    res.status(401).send("UnAuthorized");
    }
}

const register = async (req: Request<{}, {}, RegisterRequest>, res: Response) => {
  if(!req.session.logged_in)
    return res.status(401).send("UnAuthorized")

  const errors = validationResult(req);

  if (!errors.isEmpty())
    return res.status(400).send(errors.formatWith(err => `${err.msg}`).array());

  console.log(`--------registering a user ${req.body.email}-------------`);

  const getRole = await Role.findOne({ where: { id: req.body.roleId } });
  const staff = await Staff.findOne({ where: { id: req.body.staffId } });

  if (!staff)
    return res.status(400).send("Staff Does Not Exist");

  if (!getRole)
    return res.status(400).send("Role Does Not Exist");

  const fetchUser = await User.findOne({ where: { [Op.or]: [{email: req.body.email}, {phoneNumber: req.body.phoneNumber}] } });

  if (fetchUser)
    return res.status(400).send("User Already Exists");

  const canAdd = await checkSubscriptionLimit(req.session.user.ownerId, 'users');
  if (!canAdd) return res.status(403).send("Subscription limit reached for users. Please upgrade.");

  const hashedPassword = bcrypt.hashSync(req.body.password, 10);

  // UN: admin@ra.ra PWD: #4asdfeE

  try {
    var newUser = await User.create({
      email: req.body.email,
      phoneNumber: req.body.phoneNumber,
      userName: req.body.email,
      password: hashedPassword,
      ownerId: req.session.user.ownerId
    });

    await UserRole.create({
      UserId: newUser.id,
      RoleId: getRole.id,
    });

    await Staff.update({
      UserId: newUser.id
    }, { where: { id: req.body.staffId } })

    res.send("Registered Successfully");
  } catch (error) {
    var errorMessage = "";

    error.errors.forEach((element: { message: string; }) => {
      errorMessage += element.message + "\n";
    });

    return res.status(400).send(errorMessage);
  }
};

const logout = async (req: Request, res: Response) => {
  if (req.session.logged_in) {
    var user = req.session.user;

    console.log(`--------logging out ${user.userName}-------------`);

    req.session.destroy((err) => {
      if(err)
        console.log(err)
    });
    res.clearCookie("CookieName");

    res.send("Logged Out Successfully");
  } else res.status(401).send("UnAuthorized");
};

const getUser = async (req: Request, res: Response) => {
  if (req.session.logged_in) {
    var user = req.session.user;
    console.log(`--------getting user ${user.userName}-------------`);

    return res.send(user);
  } else res.status(401).send("UnAuthorized");
};

export {
    login,
    register,
    logout,
    getUser
}