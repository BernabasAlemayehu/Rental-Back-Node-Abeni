import { sequelize } from "./db";
import { Building } from "./models/building";
import { Unit } from "./models/unit";
import Tenant from "./models/tenant";
import Contract from "./models/contract";
import Payment from "./models/payment";
import Utility from "./models/utility";
import Expense from "./models/expense";
import { User } from "./models/user";
import { Staff } from "./models/staff";
import Salary from "./models/salary";
import { Role } from "./models/role";
import { RoleClaim } from "./models/roleClaim";
import { UserRole } from "./models/userRole";
import { Owner } from "./models/owner";
import { Notification } from "./models/notification";
import { Subscription } from "./models/subscription";

export const synchronization = async () => {
  console.log("Synchronization Started");
  
  try {
    await sequelize.sync({ alter: true });
    console.log("All models were synchronized successfully.");
  } catch (err: any) {
    console.error("Synchronization Error: ", err);
  }

  console.log("Synchronization Finished");
};