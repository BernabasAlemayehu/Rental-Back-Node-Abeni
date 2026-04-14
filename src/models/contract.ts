import { DataTypes, ForeignKey, InferAttributes, Model } from "sequelize";
import { sequelize } from "../db";
import Tenant from "./tenant";
import { Unit } from "./unit";

class Contract extends Model<
  InferAttributes<Contract, { omit: "Tenant" | "Unit" }>
> {
  id: number;
  tenantId: ForeignKey<number>;
  Tenant: Tenant;
  unitId: ForeignKey<number>;
  Unit: Unit;
  startDate: Date;
  endDate: Date;
  status: string;
  agreementUrl: string;
  ownerId: number;
}

Contract.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tenantId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unitId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    agreementUrl: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    indexes: [{ fields: ["ownerId"] }],
    sequelize,
  },
);

Tenant.hasMany(Contract);
Contract.belongsTo(Tenant);

Unit.hasMany(Contract);
Contract.belongsTo(Unit);

export default Contract;
