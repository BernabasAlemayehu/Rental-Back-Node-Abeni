import bcrypt from "bcrypt";
import { User } from "./models/user";
import { Staff } from "./models/staff";
import { Role } from "./models/role";
import { UserRole } from "./models/userRole";
import { Owner } from "./models/owner";
import { Building } from "./models/building";
import { Unit } from "./models/unit";
import Tenant from "./models/tenant";
import Contract from "./models/contract";
import Payment from "./models/payment";
import Expense from "./models/expense";

export const seeding = async () => {
  console.log("Seeding Started...");

  // 1. Seed Owner
  let owner = await Owner.findOne({ where: { meleyo: "SYSTEM" } });
  if (!owner) {
    owner = await Owner.create({ meleyo: "SYSTEM", name: "System Administrator", picUrl: "" });
  }

  // 2. Seed Role
  let adminRole = await Role.findOne({ where: { name: "Admin" } });
  if (!adminRole) {
    adminRole = await Role.create({ name: "Admin", isSuper: true });
  }

  // 3. Seed User
  let user = await User.findOne({ where: { userName: "Admin" } });
  if (!user) {
    const hashedPassword = bcrypt.hashSync("Admin@Pass123", 10);
    user = await User.create({
      userName: "Admin",
      email: "admin@system.com",
      emailConfirmed: true,
      phoneNumber: "0900000000",
      phoneNumberConfirmed: true,
      password: hashedPassword,
      lockOutEnabled: false,
      ownerId: owner.id
    });
  }

  // 4. Seed UserRole
  await UserRole.findOrCreate({ where: { UserId: user.id, RoleId: adminRole.id } });

  // 5. Seed Building
  let building = await Building.findOne({ where: { name: "Skyline Tower" } });
  if (!building) {
    building = await Building.create({
      name: "Skyline Tower",
      location: "Downtown Finance District, Block 4",
      ownerId: owner.id
    });
  }

  // 6. Seed Units
  const unitNames = ["Suite 101", "Suite 102", "Office 201"];
  for (const name of unitNames) {
    await Unit.findOrCreate({
      where: { name, buildingId: building.id },
      defaults: {
        type: "Commercial",
        squareMeter: 120,
        pricePerSquareMeter: 15,
        status: "Available",
        ownerId: owner.id,
        buildingId: building.id
      }
    });
  }

  // 7. Seed Tenants & Contracts
  let tenant = await Tenant.findOne({ where: { fullName: "Abebe Kebede" } });
  if (!tenant) {
    tenant = await Tenant.create({
      fullName: "Abebe Kebede",
      email: "abebe@example.com",
      phone: "0911223344",
      nationalId: "ID123456",
      nationalIdUrl: "",
      ownerId: owner.id
    });

    const unit = await Unit.findOne({ where: { name: "Suite 101" } });
    if (unit) {
      await Contract.create({
        tenantId: tenant.id,
        unitId: unit.id,
        startDate: new Date(),
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
        status: "Active",
        agreementUrl: "",
        ownerId: owner.id
      });
      await unit.update({ status: "Occupied" });
    }
  }

  // 8. Seed Payments (Income for charts)
  const seededContract = await Contract.findOne({ where: { ownerId: owner.id } });
  if (seededContract) {
    const months = [1, 2, 3]; // Last 3 months
    for (const m of months) {
      const date = new Date();
      date.setMonth(date.getMonth() - m);
      await Payment.create({
          contractId: seededContract.id,
          amount: 1800 + (Math.random() * 500),
          status: "Paid",
          type: "Rent",
          dueDate: date,
          paidDate: date,
          ownerId: owner.id
      });
    }
  }

  // 9. Seed Expenses
  await Expense.findOrCreate({
    where: { description: "Elevator Maintenance" },
    defaults: {
        type: "Maintenance",
        amount: 450,
        date: new Date(),
        buildingId: building.id,
        ownerId: owner.id
    }
  });

  console.log("Seeding Finished with Demo Data");
};
