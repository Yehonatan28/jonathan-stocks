// Written by scripts/snapshot.py: one saved file per company.
import type { Company } from './types';
import AAPL from './companies/AAPL.json';
import MSFT from './companies/MSFT.json';
import GOOGL from './companies/GOOGL.json';
import AMZN from './companies/AMZN.json';
import NVDA from './companies/NVDA.json';
import META from './companies/META.json';
import TSLA from './companies/TSLA.json';
import KO from './companies/KO.json';
import PEP from './companies/PEP.json';
import MCD from './companies/MCD.json';
import SBUX from './companies/SBUX.json';
import NKE from './companies/NKE.json';
import DIS from './companies/DIS.json';
import NFLX from './companies/NFLX.json';
import WMT from './companies/WMT.json';
import COST from './companies/COST.json';
import V from './companies/V.json';
import JPM from './companies/JPM.json';
import INTC from './companies/INTC.json';
import BA from './companies/BA.json';

export const SAVED = { AAPL, MSFT, GOOGL, AMZN, NVDA, META, TSLA, KO, PEP, MCD, SBUX, NKE, DIS, NFLX, WMT, COST, V, JPM, INTC, BA } as unknown as Record<string, Company>;
