import { DataTypes, InferAttributes, Model } from "sequelize";
import {sequelize} from '../db'

class RoleClaim extends Model<InferAttributes<RoleClaim>> {
  RoleId: number;
  value: string;
}

RoleClaim.init({
    RoleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    value: {
      type: DataTypes.STRING(125),
      allowNull: false,
    },
}, {sequelize})

export {
    RoleClaim
}