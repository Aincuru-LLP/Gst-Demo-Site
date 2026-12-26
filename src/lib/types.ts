import type { Code } from '../data/hsn';

export type Value = string | boolean | string[] | undefined;
/** One saved page or record. An uploaded file is kept as its name only; its content is never stored. */
export type Values = Record<string, Value>;
export type Errors = Record<string, string>;

export type TabId = 'business' | 'promoters' | 'signatory' | 'representative' | 'principal' | 'additional' | 'goods' | 'bank' | 'state' | 'aadhaar' | 'verification';

export interface Existing { type: string; number: string; date: string }
export interface Challan { cpin: string; status: 'Pending' | 'Paid' | 'Failed' }
export interface Message { id: number; at: string; to: string; subject: string; body: string; link?: string }

export type Status = 'Draft' | 'Submitted' | 'Pending for Validation' | 'Pending for Aadhaar e-KYC Authentication' | 'Pending for Processing';

export interface Application {
  trn: string; kind: 'single' | 'master'; created: string; expiry: string; modified: string; status: Status;
  legalName: string; pan: string; email: string; mobile: string; state: string; district: string; states: string[];
  business: Values; tradeNames: string[]; existing: Existing[]; challans: Challan[]; compositionConfirmed: boolean;
  promoters: Values[]; signatories: Values[]; representative: Values;
  principal: Values; places: Values[]; placeCount: string;
  goods: Code[]; services: Code[]; banks: Values[]; bankCount: string;
  stateInfo: Values; aadhaar: Values; verification: Values;
  done: Partial<Record<TabId, boolean>>;
  asked: boolean; fromMaster: boolean; notice: string; arn: string;
  /** Person key -> time of successful e-KYC. */
  ekyc: Record<string, string>; linkSent: number;
}

export interface Pending { step: 'new' | 'trn'; kind: Application['kind']; form: Values; states: string[]; trn: string }
export interface Database { apps: Application[]; session: string; pending: Pending | null; messages: Message[]; serial: number }
