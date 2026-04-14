import { Request, Response } from "express";
import Expense from "../models/expense";
import { Building } from "../models/building";

export const recordExpense = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { buildingId, type, amount, description, date } = req.body;

  try {
    // Verify building belongs to owner
    const building = await Building.findOne({
      where: { id: buildingId, ownerId: req.session.user.ownerId },
    });
    if (!building) return res.status(403).send("Unauthorized building access");

    const expense = await Expense.create({
      buildingId,
      type,
      amount,
      description,
      date: date || new Date(),
      ownerId: req.session.user.ownerId,
    });

    res.status(201).json(expense);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getExpenses = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const expenses = await Expense.findAll({
      where: { ownerId: req.session.user.ownerId },
      include: [Building],
      order: [['date', 'DESC']],
    });
    res.json(expenses);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};
