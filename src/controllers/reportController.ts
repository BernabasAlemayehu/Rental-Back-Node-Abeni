import { Request, Response } from "express";
import Payment from "../models/payment";
import { Unit } from "../models/unit";
import { Building } from "../models/building";
import Expense from "../models/expense";
import { sequelize } from "../db";
import { Op } from "sequelize";

export const getDashboardStats = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const ownerId = req.session.user.ownerId;

  try {
    // 1. Total Income (Sum of Paid payments)
    const totalIncome = await Payment.sum('amount', {
      where: { ownerId, status: 'Paid' }
    }) || 0;

    // 2. Total Expenses
    const totalExpenses = await Expense.sum('amount', {
        where: { ownerId }
    }) || 0;

    // 3. Outstanding Payments (Sum of Unpaid and Late payments)
    const outstandingPayments = await Payment.sum('amount', {
      where: { 
        ownerId, 
        status: { [Op.in]: ['Unpaid', 'Late'] } 
      }
    }) || 0;

    // 4. Occupancy Rate
    const totalUnitsCount = await Unit.count({
      include: [{
        model: Building,
        where: { ownerId }
      }]
    });
    
    const occupiedUnitsCount = await Unit.count({
      where: { status: 'Occupied' },
      include: [{
        model: Building,
        where: { ownerId }
      }]
    });

    const occupancyRate = totalUnitsCount > 0 ? (occupiedUnitsCount / totalUnitsCount) * 100 : 0;

    // 5. Monthly Trend (Income vs Expense)
    // Simplified: Show last 6 months of paid income
    const monthlyIncome = await Payment.findAll({
      attributes: [
        [sequelize.fn('date_trunc', 'month', sequelize.col('paidDate')), 'month'],
        [sequelize.fn('sum', sequelize.col('amount')), 'total']
      ],
      where: { 
        ownerId, 
        status: 'Paid',
        paidDate: { [Op.ne]: null }
      },
      group: [sequelize.fn('date_trunc', 'month', sequelize.col('paidDate'))],
      order: [[sequelize.fn('date_trunc', 'month', sequelize.col('paidDate')), 'DESC']],
      limit: 6
    });

    res.json({
      totalIncome,
      totalExpenses,
      netProfit: totalIncome - totalExpenses,
      outstandingPayments,
      totalUnits: totalUnitsCount,
      occupiedUnits: occupiedUnitsCount,
      occupancyRate: occupancyRate.toFixed(2) + '%',
      monthlyIncome
    });
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getBuildingPerformance = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const ownerId = req.session.user.ownerId;

  try {
    const buildings = await Building.findAll({
      where: { ownerId },
      include: [
        {
          model: Unit,
          attributes: ['id', 'status', 'squareMeter', 'pricePerSquareMeter']
        },
        {
          model: Expense,
          attributes: ['amount']
        }
      ]
    });

    const performance = buildings.map(building => {
      const units = building.Units || [];
      const expenses = (building as any).Expenses || [];
      const totalUnits = units.length;
      const occupied = units.filter(u => u.status === 'Occupied').length;
      const potentialMonthlyIncome = units.reduce((acc, u) => acc + (u.squareMeter * u.pricePerSquareMeter), 0);
      const totalBuildingExpenses = expenses.reduce((acc: any, e: any) => acc + e.amount, 0);

      return {
        id: building.id,
        name: building.name,
        location: building.location,
        totalUnits,
        occupied,
        occupancyRate: totalUnits > 0 ? ((occupied / totalUnits) * 100).toFixed(2) + '%' : '0%',
        potentialMonthlyIncome,
        totalExpenses: totalBuildingExpenses,
        netPotential: potentialMonthlyIncome - (totalBuildingExpenses / 12) // Rough estimate
      };
    });

    res.json(performance);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};
