import { appConfig } from '@/lib/config/app-config';

export type ActionResult<T = unknown> = {
  success?: boolean;
  error?: string;
  demo?: boolean;
  data?: T;
};

export const DEMO_SUCCESS: ActionResult = { success: true, demo: true };

export function demoWriteResult(): ActionResult | null {
  if (appConfig.isDemoMode) {
    return DEMO_SUCCESS;
  }
  return null;
}
