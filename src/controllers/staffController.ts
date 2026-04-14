import { Request, Response } from "express";
import { validationResult } from 'express-validator/'
import { Staff } from "../models/staff";
import { User } from "../models/user";
import { StaffCreateUpdateRequest } from "../types";
import { Notification } from "../models/notification";
import { Sender } from "../notificationSender";
import { Server } from "socket.io";

const getStaff = async (req: Request<{}, {}, {}, {id: number}>, res: Response) => {
    if(req.session.logged_in){
        const errors = validationResult(req)

        if(!errors.isEmpty())
            return res.status(400).send(errors.formatWith(err => `${err.msg}`).array())

        var staff = await Staff.findOne({where: {id: req.query.id},
            attributes: {exclude: ['UserId']},
            include: [{model: User, attributes: ['userName', 'phoneNumber']}]
        })

        if(!staff)
            return res.status(404).send('Staff not found.')
        
        res.send(staff)
    }
    else 
        res.send('UnAuthorized!')
}

const getStaffs = async (req: Request, res: Response) => {
    if(req.session.logged_in){
        var staffes = await Staff.findAll({attributes: {exclude: ['UserId']},
            include: [{model: User, attributes: ['userName', 'phoneNumber']}]
        })

        for (let index = 0; index < staffes.length; index++) {
            const element = staffes[index];
        }        

        res.send(staffes)
    }
    else 
        res.status(401).send('UnAuthorized!')
}

const createStaff = async (req: Request<{}, {}, StaffCreateUpdateRequest>, res: Response) => {
    console.log('------------- creating staff -------------------')
    if(!req.session.logged_in)
        return res.status(401).send('UnAuthorized!')

    const errors = validationResult(req)

    if(!errors.isEmpty())
        return res.status(400).send(errors.formatWith(err => `${err.msg}`).array())

    try {
        await Staff.create({
            firstName: req.body.firstName,
            middleName: req.body.middleName,
            lastName: req.body.lastName,
            phoneNumber: req.body.phoneNumber
        })

        res.send('Staff created successfully')
    } catch (error) {
        var errorMessage = "";

        error.errors.forEach((element: { message: string; }) => {
            errorMessage += element.message + "\n";
        });

        return res.status(400).send(errorMessage);
    }
}

const updateStaff = async (req: Request<{}, {}, StaffCreateUpdateRequest>, res: Response, io: Server) => {
    console.log('------------- creating staff -------------------')
    if(!req.session.logged_in)
        return res.status(401).send('UnAuthorized!')

    const errors = validationResult(req)

    if(!errors.isEmpty())
        return res.status(400).send(errors.formatWith(err => `${err.msg}`).array())

    var staff = await Staff.findOne({where: {id: req.body.id}})

    if(!staff)
        return res.status(404).send("Staff not found!")

    try {
        await Staff.update({
            firstName: req.body.firstName ? req.body.firstName : staff.dataValues.firstName,
            middleName: req.body.middleName ? req.body.middleName : staff.dataValues.middleName,
            lastName: req.body.lastName ? req.body.lastName : staff.dataValues.lastName,
            phoneNumber: req.body.phoneNumber ? req.body.phoneNumber : staff.dataValues.phoneNumber
        }, {where: {id: req.body.id}})

        // Example of notification sending to SystemToadmin2@ra.ra
        var notification = await Notification.create({
            userName: "System",
            group: "SystemToadmin2@ra.ra",
            message: "Staff " + staff.dataValues.firstName + ' updated',
            target: 1,
            targetId: staff.id
        })

        Sender(io, [notification])

        res.send('Staff updated successfully')
    } catch (error) {
        var errorMessage = "";

        error.errors.forEach((element: { message: string; }) => {
            errorMessage += element.message + "\n";
        });

        return res.status(400).send(errorMessage);
    }
}

export {
    getStaff,
    getStaffs,
    createStaff,
    updateStaff
}