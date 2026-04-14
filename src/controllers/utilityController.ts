import { Request, Response } from "express";
import Utility from "../models/utility";
import Payment from "../models/payment";
import { Unit } from "../models/unit";
import Contract from "../models/contract";

export const recordReading = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { unitId, type, currentReading, rate, month, year } = req.body;

  try {
    // 1. Get the latest reading for this unit and type to set as previousReading
    const lastUtility = await Utility.findOne({
      where: { unitId, type, ownerId: req.session.user.ownerId },
      order: [['createdAt', 'DESC']],
    });

    const previousReading = lastUtility ? lastUtility.currentReading : 0;
    
    // Formula: Bill = (Current Reading - Previous Reading) × Rate
    // For flat-rate utilities like 'Internet', we can send currentReading = 1, previous = 0, rate = flatAmount
    const consumption = currentReading - previousReading;
    const amount = consumption * rate;

    // 2. Create the Payment record first (so we can link it)
    const activeContract = await Contract.findOne({
        where: { unitId, status: 'Active', ownerId: req.session.user.ownerId }
    });

    if (!activeContract) {
        return res.status(400).send("No active contract found for this unit. Cannot bill utility.");
    }

    const payment = await Payment.create({
        contractId: activeContract.id,
        amount: amount,
        dueDate: new Date(year, month, 10), // Example: due on the 10th
        status: 'Unpaid',
        type: `Utility: ${type}`,
        ownerId: req.session.user.ownerId
    });

    // 3. Create the Utility record
    const utility = await Utility.create({
      unitId,
      type,
      previousReading,
      currentReading,
      rate,
      amount,
      month,
      year,
      ownerId: req.session.user.ownerId,
      paymentId: payment.id,
      status: 'Billed'
    });

    res.status(201).json({ utility, payment });
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getUtilities = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const utilities = await Utility.findAll({
      where: { ownerId: req.session.user.ownerId },
      include: [Unit, Payment],
      order: [['year', 'DESC'], ['month', 'DESC']],
    });
    res.json(utilities);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};
