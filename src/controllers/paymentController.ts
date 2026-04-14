import { Request, Response } from "express";
import Payment from "../models/payment";
import Contract from "../models/contract";
import Tenant from "../models/tenant";
import { Unit } from "../models/unit";
import { Op } from "sequelize";
import { sendEmail, sendSMS } from "../services/messagingService";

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
            include: [Unit, Tenant]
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

            // Notify Tenant
            if (contract.Tenant.email) {
                await sendEmail(
                    contract.Tenant.email, 
                    "New Rent Invoice", 
                    `Hello ${contract.Tenant.fullName}, a new rent invoice for ${contract.Unit.name} has been generated. Amount: ${rentAmount}. Due date: ${dueDate.toDateString()}.`
                );
            }
            if (contract.Tenant.phone) {
                await sendSMS(contract.Tenant.phone, `New Rent Invoice: ${rentAmount} due on ${dueDate.toDateString()}`);
            }
        }

        res.json({ message: `Generated ${payments.length} rent invoices`, payments });
    } catch (error: any) {
        res.status(500).send(error.message);
    }
};

export const calculateLateFees = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send("Unauthorized");

    try {
        const unpaidPayments = await Payment.findAll({
            where: { 
                ownerId: req.session.user.ownerId, 
                status: { [Op.or]: ['Unpaid', 'Late'] },
                dueDate: { [Op.lt]: new Date() } // Past due
            }
        });

        const lateFeeRate = 0.05; // 5% late fee
        const updatedPayments = [];

        for (const payment of unpaidPayments) {
            // Apply fee ONLY if not already marked Late or apply once? 
            // Simple logic: If status is Unpaid and past due, mark Late and add 5%
            if (payment.status === 'Unpaid') {
                const lateFee = payment.amount * lateFeeRate;
                payment.amount += lateFee;
                payment.status = 'Late';
                await payment.save();
                updatedPayments.push(payment);

                // Notify Tenant of Late Fee
                // We need to fetch the tenant info
                const detailedPayment = await Payment.findByPk(payment.id, {
                    include: [{ model: Contract, include: [Tenant] }]
                });

                if (detailedPayment?.Contract?.Tenant) {
                    const tenant = detailedPayment.Contract.Tenant;
                    if (tenant.email) {
                        await sendEmail(
                            tenant.email,
                            "Late Rent Payment Reminder",
                            `Hello ${tenant.fullName}, your payment for unit ${detailedPayment.Contract.id} is overdue. A 5% late fee has been applied. New balance: ${payment.amount}.`
                        );
                    }
                    if (tenant.phone) {
                        await sendSMS(tenant.phone, `Late Payment Alert: 5% fee applied. New balance: ${payment.amount}. Please pay ASAP.`);
                    }
                }
            }
        }

        res.json({ message: `Processed ${updatedPayments.length} late payments`, updatedPayments });
    } catch (error: any) {
        res.status(500).send(error.message);
    }
};

export const getInvoice = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send("Unauthorized");

    const { id } = req.params;
    try {
        const payment = await Payment.findOne({
            where: { id, ownerId: req.session.user.ownerId },
            include: [{ model: Contract, include: [Tenant, Unit] }]
        });

        if (!payment) return res.status(404).send("Invoice not found");

        // Mock invoice generation logic
        const invoiceData = {
            invoiceId: `INV-${payment.id}`,
            tenant: payment.Contract.Tenant.fullName,
            unit: payment.Contract.Unit.name,
            amount: payment.amount,
            dueDate: payment.dueDate,
            status: payment.status,
            type: payment.type,
            company: "Commercial Property ERP System"
        };

        res.json(invoiceData);
    } catch (error: any) {
        res.status(500).send(error.message);
    }
};
