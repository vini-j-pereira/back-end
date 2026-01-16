import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

export enum ServiceRequestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

interface ServiceRequestAttributes {
  id: string;
  client_id: string;
  category_id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  latitude: number;
  longitude: number;
  status: ServiceRequestStatus;
  budget?: number;
  accepted_professional_id?: string;
  created_at: Date;
  updated_at: Date;
}

interface ServiceRequestCreationAttributes extends Optional<ServiceRequestAttributes, 'id' | 'status' | 'created_at' | 'updated_at'> {}

class ServiceRequest extends Model<ServiceRequestAttributes, ServiceRequestCreationAttributes> implements ServiceRequestAttributes {
  public id!: string;
  public client_id!: string;
  public category_id!: string;
  public title!: string;
  public description!: string;
  public address!: string;
  public city!: string;
  public state!: string;
  public postal_code!: string;
  public latitude!: number;
  public longitude!: number;
  public status!: ServiceRequestStatus;
  public budget?: number;
  public accepted_professional_id?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public readonly client?: any;
  public readonly category?: any;
  public readonly accepted_professional?: any;
}

ServiceRequest.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    client_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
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
    address: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    postal_code: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ServiceRequestStatus)),
      defaultValue: ServiceRequestStatus.PENDING,
    },
    budget: {
      type: DataTypes.DECIMAL(10, 2),
      validate: {
        min: 0,
      },
    },
    accepted_professional_id: {
      type: DataTypes.UUID,
      references: {
        model: 'professionals',
        key: 'id',
      },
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
    tableName: 'service_requests',
    timestamps: true,
    underscored: true,
  }
);

export default ServiceRequest;