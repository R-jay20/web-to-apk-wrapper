import { WebApp } from '../types/WebApp';

export type RootStackParamList = {
  Welcome: undefined;
  OnboardingLock: undefined;
  Dashboard: undefined;
  AddApp: undefined;
  EditApp: { app: WebApp };
  WebView: { app: WebApp };
  Settings: undefined;
  ChangePin: undefined;
  SetupPin: { mode: 'enable' | 'change' };
};
