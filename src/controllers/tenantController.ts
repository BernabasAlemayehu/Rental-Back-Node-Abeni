import { Request, Response } from "express";
import Tenant from "../models/tenant";
import Contract from "../models/contract";
import { Unit } from "../models/unit";
import { validationResult } from "express-validator";

// Tenant Controllers
export const createTenant = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const tenant = await Tenant.create({
      ...req.body,
      ownerId: req.session.user.ownerId,
    });
    res.status(201).json(tenant);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getTenants = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const tenants = await Tenant.findAll({
      where: { ownerId: req.session.user.ownerId },
    });
    res.json(tenants);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

// Contract Controllers
export const createContract = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    // Verify tenant and unit belong to owner
    const tenant = await Tenant.findOne({
      where: { id: req.body.tenantId, ownerId: req.session.user.ownerId },
    });
    const unit = await Unit.findByPk(req.body.unitId, {
      include: ["Building"],
    });

    if (!tenant || !unit || (unit as any).Building.ownerId !== req.session.user.ownerId) {
      return res.status(403).send("Unauthorized tenant or unit access");
    }

    const contract = await Contract.create({
      ...req.body,
      ownerId: req.session.user.ownerId,
      status: 'Active'
    });

    // Update unit status to Occupied
    await Unit.update({ status: 'Occupied' }, { where: { id: unit.id } });

    res.status(201).json(contract);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getContracts = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const contracts = await Contract.findAll({
      where: { ownerId: req.session.user.ownerId },
      include: [Tenant, Unit],
    });
    res.json(contracts);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const terminateContract = async (req: Request, res: Response) => {
    if (!req.session.logged_in) return res.status(401).send("Unauthorized");
  
    const { id } = req.params;
    try {
      const contract = await Contract.findOne({
        where: { id, ownerId: req.session.user.ownerId },
      });
  
      if (!contract) return res.status(404).send("Contract not found");
  
      await contract.update({ status: 'Terminated', endDate: new Date() });
      
      // Update unit status to Available
      await Unit.update({ status: 'Available' }, { where: { id: contract.unitId } });
  
      res.json(contract);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  };
