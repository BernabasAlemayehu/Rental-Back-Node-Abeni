import { Request, Response } from "express";
import { Subscription } from "../models/subscription";
import { Building } from "../models/building";
import { Unit } from "../models/unit";
import { User } from "../models/user";

export const getMySubscription = async (req: Request, res: Response) => {
  if (!req.session.logged_in) return res.status(401).send("Unauthorized");

  try {
    const subscription = await Subscription.findOne({
      where: { ownerId: req.session.user.ownerId, status: 'Active' },
    });
    
    if (!subscription) return res.status(404).send("No active subscription found");

    // Get current usage
    const buildingCount = await Building.count({ where: { ownerId: req.session.user.ownerId } });
    const unitCount = await Unit.count({ 
      include: [{ model: Building, where: { ownerId: req.session.user.ownerId } }] 
    });
    const userCount = await User.count({ where: { ownerId: req.session.user.ownerId } });

    res.json({
      subscription,
      usage: {
        buildings: buildingCount,
        units: unitCount,
        users: userCount
      },
      limits: {
        buildings: subscription.maxBuildings,
        units: subscription.maxUnits,
        users: subscription.maxUsers
      }
    });
  } catch (error: any) {
    res.status(500).send(error.message);
  }
};

// Internal utility to check if a SaaS limit is reached
export const checkSubscriptionLimit = async (ownerId: number, type: 'buildings' | 'units' | 'users'): Promise<boolean> => {
  const sub = await Subscription.findOne({ where: { ownerId, status: 'Active' } });
  if (!sub) return false;

  let current = 0;
  let limit = 0;

  if (type === 'buildings') {
    current = await Building.count({ where: { ownerId } });
    limit = sub.maxBuildings;
  } else if (type === 'units') {
    current = await Unit.count({ include: [{ model: Building, where: { ownerId } }] });
    limit = sub.maxUnits;
  } else if (type === 'users') {
    current = await User.count({ where: { ownerId } });
    limit = sub.maxUsers;
  }

  return current < limit;
};
