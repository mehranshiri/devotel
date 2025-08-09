import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, Unique } from 'typeorm';

export enum JobOfferProvider {
  PROVIDER1 = 'provider1',
  PROVIDER2 = 'provider2',
}

export enum JobType {
  FULL_TIME = 'Full-Time',
  PART_TIME = 'Part-Time',
  CONTRACT = 'Contract',
  FREELANCE = 'Freelance',
}

@Unique('UQ_job_provider_source', ['provider', 'providerJobId'])
@Entity('job_offers')
export class JobOffer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  @Index()
  title: string;

  @Column({ type: 'varchar', length: 255 })
  @Index()
  companyName: string;

  @Column({ type: 'varchar', length: 100 })
  @Index()
  location: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  state: string;

  @Column({ type: 'boolean', default: false })
  remote: boolean;

  @Column({ type: 'enum', enum: JobType, nullable: true })
  jobType: JobType;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  salaryMin: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  salaryMax: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  salaryRange: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  industry: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  website: string;

  @Column({ type: 'int', nullable: true })
  experienceRequired: number;

  @Column({ type: 'text', array: true, default: [] })
  skills: string[];

  @Column({ type: 'text', array: true, default: [] })
  technologies: string[];

  @Column({ type: 'enum', enum: JobOfferProvider })
  @Index()
  provider: JobOfferProvider;

  @Column({ type: 'varchar', length: 100 })
  @Index()
  providerJobId: string;

  @Column({ type: 'timestamp' })
  @Index()
  postedDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Helper method to check if this is a duplicate
  isDuplicate(other: JobOffer): boolean {
    return (
      this.provider === other.provider &&
      this.providerJobId === other.providerJobId
    );
  }
}
