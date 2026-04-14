import { DataTypes, InferAttributes, Model } from "sequelize";
import {sequelize} from '../db'

class Notification extends Model<InferAttributes<Notification>> {
    id: number;
    group: string;
    userName: string;
    message: string;
    seen: boolean;
    target: number;
    targetId: number;
}

Notification.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    group: {
        type: DataTypes.STRING(125),
        allowNull: false
    },
    userName: {
        type: DataTypes.STRING(125),
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
    },
    seen: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    target: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    targetId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {sequelize})

export {
    Notification
}