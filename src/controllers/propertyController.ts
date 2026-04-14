import { Request, Response } from "express";
import { Building } from "../models/building";
import { Unit } from "../models/unit";
import { validationResult } from "express-validator";
import { checkSubscriptionLimit } from "./subscriptionController";

// Building Controllers
export const createBuilding = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const canAdd = await checkSubscriptionLimit(req.session.user.ownerId, 'buildings');
    if (!canAdd) return res.status(403).send("Subscription limit reached for buildings. Please upgrade.");

    const building = await Building.create({
      ...req.body,
      ownerId: req.session.user.ownerId,
    });
    res.status(201).json(building);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getBuildings = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const buildings = await Building.findAll({
      where: { ownerId: req.session.user.ownerId },
      include: [Unit],
    });
    res.json(buildings);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const updateBuilding = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { id } = req.params;
  try {
    const [updated] = await Building.update(req.body, {
      where: { id, ownerId: req.session.user.ownerId },
    });
    if (updated) {
      const updatedBuilding = await Building.findByPk(id);
      return res.json(updatedBuilding);
    }
    res.status(404).send("Building not found");
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const deleteBuilding = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { id } = req.params;
  try {
    const deleted = await Building.destroy({
      where: { id, ownerId: req.session.user.ownerId },
    });
    if (deleted) return res.status(204).send();
    res.status(404).send("Building not found");
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

// Unit Controllers
export const createUnit = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const canAdd = await checkSubscriptionLimit(req.session.user.ownerId, 'units');
    if (!canAdd) return res.status(403).send("Subscription limit reached for units. Please upgrade.");

    // Verify building belongs to owner
    const building = await Building.findOne({
      where: { id: req.body.buildingId, ownerId: req.session.user.ownerId },
    });
    if (!building) return res.status(403).send("Unauthorized building access");

    const unit = await Unit.create(req.body);
    res.status(201).json(unit);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const getUnits = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { buildingId } = req.query;
  try {
    const whereClause: any = {};
    if (buildingId) {
      // Verify building belongs to owner
      const building = await Building.findOne({
        where: { id: buildingId as string, ownerId: req.session.user.ownerId },
      });
      if (!building) return res.status(403).send("Unauthorized building access");
      whereClause.buildingId = buildingId;
    } else {
      // Get all units for all buildings of this owner
      const buildings = await Building.findAll({
         where: { ownerId: req.session.user.ownerId },
         attributes: ['id']
      });
      whereClause.buildingId = buildings.map(b => b.id);
    }

    const units = await Unit.findAll({ where: whereClause });
    res.json(units);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const updateUnit = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { id } = req.params;
  try {
    const unit = await Unit.findByPk(id, { include: [Building] });
    if (!unit || unit.Building.ownerId !== req.session.user.ownerId) {
       return res.status(404).send("Unit not found");
    }

    await unit.update(req.body);
    res.json(unit);
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

export const deleteUnit = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  const { id } = req.params;
  try {
    const unit = await Unit.findByPk(id, { include: [Building] });
    if (!unit || unit.Building.ownerId !== req.session.user.ownerId) {
       return res.status(404).send("Unit not found");
    }

    await unit.destroy();
    res.status(204).send();
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};
