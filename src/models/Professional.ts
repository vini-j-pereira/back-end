import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

export enum DocumentType {
  CPF = 'cpf',
  CNPJ = 'cnpj',
}

interface ProfessionalAttributes {
  id: string;
  user_id: string;
  document_type: DocumentType;
  document_number: string;
  business_name?: string;
  service_radius: number;
  rating: number;
  experience_years?: number;
  about?: string;
  is_verified: boolean;
  latitude?: number;
  longitude?: number;
  created_at: Date;
  updated_at: Date;
}

interface ProfessionalCreationAttributes extends Optional<ProfessionalAttributes, 'id' | 'rating' | 'is_verified' | 'created_at' | 'updated_at'> {}

class Professional extends Model<ProfessionalAttributes, ProfessionalCreationAttributes> implements ProfessionalAttributes {
  public id!: string;
  public user_id!: string;
  public document_type!: DocumentType;
  public document_number!: string;
  public business_name?: string;
  public service_radius!: number;
  public rating!: number;
  public experience_years?: number;
  public about?: string;
  public is_verified!: boolean;
  public latitude?: number;
  public longitude?: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public readonly user?: any;
  public readonly services?: any[];
}

Professional.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    document_type: {
      type: DataTypes.ENUM(...Object.values(DocumentType)),
      allowNull: false,
    },
    document_number: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true,
    },
    business_name: {
      type: DataTypes.STRING(100),
    },
    service_radius: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10,
      validate: {
        min: 1,
        max: 100,
      },
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0,
      validate: {
        min: 0,
        max: 5,
      },
    },
    experience_years: {
      type: DataTypes.INTEGER,
      validate: {
        min: 0,
      },
    },
    about: {
      type: DataTypes.TEXT,
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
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
    tableName: 'professionals',
    timestamps: true,
    underscored: true,
  }
);

export default Professional;