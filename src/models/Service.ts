import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

export enum PriceType {
  HOURLY = 'hourly',
  FIXED = 'fixed',
  DAILY = 'daily',
}

interface ServiceAttributes {
  id: string;
  professional_id: string;
  category_id: string;
  title: string;
  description: string;
  price: number;
  price_type: PriceType;
  duration?: number;
  is_available: boolean;
  created_at: Date;
  updated_at: Date;
}

interface ServiceCreationAttributes extends Optional<ServiceAttributes, 'id' | 'is_available' | 'created_at' | 'updated_at'> {}

class Service extends Model<ServiceAttributes, ServiceCreationAttributes> implements ServiceAttributes {
  public id!: string;
  public professional_id!: string;
  public category_id!: string;
  public title!: string;
  public description!: string;
  public price!: number;
  public price_type!: PriceType;
  public duration?: number;
  public is_available!: boolean;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public readonly professional?: any;
  public readonly category?: any;
}

Service.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    professional_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'professionals',
        key: 'id',
      },
    },
    category_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    price_type: {
      type: DataTypes.ENUM(...Object.values(PriceType)),
      allowNull: false,
    },
    duration: {
      type: DataTypes.INTEGER,
      validate: {
        min: 1,
      },
    },
    is_available: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'services',
    timestamps: true,
    underscored: true,
  }
);

export default Service;