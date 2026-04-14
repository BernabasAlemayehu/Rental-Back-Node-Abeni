import { Request, Response } from "express";
import Payment from "../models/payment";
import Contract from "../models/contract";
import Tenant from "../models/tenant";
import { Unit } from "../models/unit";

export const recordPayment = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const payment = await Payment.create({
      ...req.body,
      ownerId: req.session.user.ownerId,
      paidDate: new Date(),
      status: 'Paid'
    });
    res.status(201).json(payment);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getPayments = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const payments = await Payment.findAll({
      where: { ownerId: req.session.user.ownerId },
      include: [{
        model: Contract,
        include: [Tenant, Unit]
      }],
    });
    res.json(payments);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const generateMonthlyRent = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send("Unauthorized");

    try {
        const activeContracts = await Contract.findAll({
            where: { ownerId: req.session.user.ownerId, status: 'Active' },
            include: [Unit]
        });

        const payments = [];
        const today = new Date();
        const dueDate = new Date(today.getFullYear(), today.getMonth() + 1, 5); // Due 5th of next month

        for (const contract of activeContracts) {
            const rentAmount = contract.Unit.pricePerSquareMeter * contract.Unit.squareMeter;
            
            const payment = await Payment.create({
                contractId: contract.id,
                amount: rentAmount,
                dueDate: dueDate,
                status: 'Unpaid',
                type: 'Rent',
                ownerId: req.session.user.ownerId
            });
            payments.push(payment);
        }

        res.json({ message: `Generated ${payments.length} rent invoices`, payments });
    } catch (error: any) {
        res.status(500).send(error.message);
    }
};
