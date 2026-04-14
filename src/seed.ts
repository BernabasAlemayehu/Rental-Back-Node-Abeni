import bcrypt from "bcrypt";
import { User } from "./models/user";
import { Staff } from "./models/staff";
import { Role } from "./models/role";
import { UserRole } from "./models/userRole";
import { Owner } from "./models/owner";

export const seeding = async () => {
  console.log("Seeding Started...");

  // 1. Seed Owner (System / Default)
  let owner = await Owner.findOne({ where: { meleyo: "SYSTEM" } });
  if (!owner) {
    owner = await Owner.create({
      meleyo: "SYSTEM",
      name: "System Administrator",
      picUrl: ""
    });
    console.log("Owner Seeded");
  }

  // 2. Seed Role
  let role = await Role.findOne({ where: { name: "Admin" } });
  if (!role) {
    role = await Role.create({
      name: "Admin",
      isSuper: true,
    });
    console.log("Role Seeded");
  }

  // 3. Seed User
  let user = await User.findOne({ where: { userName: "Admin" } });
  if (!user) {
    const hashedPassword = bcrypt.hashSync("Admin@Pass123", 10);
    user = await User.create({
      userName: "Admin",
      email: "admin@system.com",
      emailConfirmed: true,
      phoneNumber: "0900000000",
      phoneNumberConfirmed: true,
      password: hashedPassword,
      lockOutEnabled: false,
      ownerId: owner.id
    });
    console.log("User Seeded");
  }

  // 4. Seed UserRole
  const userRole = await UserRole.findOne({ where: { UserId: user.id, RoleId: role.id } });
  if (!userRole) {
    await UserRole.create({
      RoleId: role.id,
      UserId: user.id,
    });
    console.log("UserRole Seeded");
  }

  // 5. Seed Staff
  const staff = await Staff.findOne({ where: { UserId: user.id } });
  if (!staff) {
    await Staff.create({
      firstName: "System",
      middleName: "Admin",
      lastName: "Master",
      UserId: user.id,
      phoneNumber: "0900000000",
      ownerId: owner.id
    });
    console.log("Staff Seeded");
  }

  console.log("Seeding Finished");
};
