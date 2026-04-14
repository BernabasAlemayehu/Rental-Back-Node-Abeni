import { Request, Response } from "express";
import { validationResult } from 'express-validator/'
import { Staff } from "../models/staff";
import { User } from "../models/user";
import Salary from "../models/salary";
import { StaffCreateUpdateRequest } from "../types";
import { Notification } from "../models/notification";
import { Sender } from "../notificationSender";
import { Server } from "socket.io";

export const getStaff = async (req: Request<{}, {}, {}, { id: number }>, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send('Unauthorized');

    const ownerId = req.session.user.ownerId;
    const staff = await Staff.findOne({
        where: { id: req.query.id, ownerId },
        attributes: { exclude: ['UserId'] },
        include: [{ model: User, attributes: ['userName', 'phoneNumber'] }]
    });

    if (!staff) return res.status(404).send('Staff not found.');
    res.send(staff);
}

export const getStaffs = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send('Unauthorized');

    const ownerId = req.session.user.ownerId;
    const staffes = await Staff.findAll({
        where: { ownerId },
        attributes: { exclude: ['UserId'] },
        include: [{ model: User, attributes: ['userName', 'phoneNumber'] }]
    });

    res.send(staffes);
}

export const createStaff = async (req: Request<{}, {}, StaffCreateUpdateRequest>, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send('Unauthorized');

    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).send(errors.array());

    try {
        const staff = await Staff.create({
            firstName: req.body.firstName,
            middleName: req.body.middleName,
            lastName: req.body.lastName,
            phoneNumber: req.body.phoneNumber,
            jobTitle: req.body.jobTitle,
            baseSalary: req.body.baseSalary,
            ownerId: req.session.user.ownerId
        });

        res.status(201).json(staff);
    } catch (error: any) {
        res.status(400).send(error.message);
    }
}

export const updateStaff = async (req: Request<{}, {}, StaffCreateUpdateRequest>, res: Response, io?: Server) => {
    if (!req.session.logged_in) return res.status(401).send('Unauthorized');

    const ownerId = req.session.user.ownerId;
    const staff = await Staff.findOne({ where: { id: req.body.id, ownerId } });

    if (!staff) return res.status(404).send("Staff not found!");

    try {
        await staff.update({
            firstName: req.body.firstName || staff.firstName,
            middleName: req.body.middleName || staff.middleName,
            lastName: req.body.lastName || staff.lastName,
            phoneNumber: req.body.phoneNumber || staff.phoneNumber,
            jobTitle: req.body.jobTitle || staff.jobTitle,
            baseSalary: req.body.baseSalary || staff.baseSalary,
        });

        if (io) {
            const notification = await Notification.create({
                userName: "System",
                group: req.session.user.userName,
                message: "Staff " + staff.firstName + ' updated',
                target: 1,
                targetId: staff.id,
                ownerId: req.session.user.ownerId // If notification model has ownerId
            } as any);
            Sender(io, [notification]);
        }

        res.send('Staff updated successfully');
    } catch (error: any) {
        res.status(400).send(error.message);
    }
}

// Payroll Logic
export const generateMonthlyPayroll = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send('Unauthorized');

    const { month, year } = req.body;
    const ownerId = req.session.user.ownerId;

    try {
        const staffList = await Staff.findAll({ where: { ownerId } });
        const payroll = [];

        for (const staff of staffList) {
            if (staff.baseSalary > 0) {
                const salary = await Salary.create({
                    staffId: staff.id,
                    amount: staff.baseSalary,
                    month,
                    year,
                    status: 'Pending',
                    ownerId
                });
                payroll.push(salary);
            }
        }
        res.json({ message: `Generated ${payroll.length} salary records`, payroll });
    } catch (error: any) {
        res.status(500).send(error.message);
    }
}

export const paySalary = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send('Unauthorized');

    const { id } = req.params;
    const ownerId = req.session.user.ownerId;

    try {
        const salary = await Salary.findOne({ where: { id, ownerId } });
        if (!salary) return res.status(404).send("Salary record not found");

        await salary.update({ status: 'Paid', paidDate: new Date() });
        res.send("Salary marked as paid");
    } catch (error: any) {
        res.status(500).send(error.message);
    }
}

export const getSalaries = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send('Unauthorized');
    
    const ownerId = req.session.user.ownerId;
    try {
        const salaries = await Salary.findAll({
            where: { ownerId },
            include: [Staff]
        });
        res.json(salaries);
    } catch (error: any) {
        res.status(500).send(error.message);
    }
}