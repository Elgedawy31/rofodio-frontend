import { useSelector } from 'react-redux';
import { Outlet } from 'react-router-dom';
import { RootState } from '@/store/store';
import SmsGuardForm from './SmsGuardForm';
import OnHold from './OnHold';

const SmsGuard = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  if (user?.smsNumbers && user?.smsNumbers?.length > 0) return <Outlet />
  return <SmsGuardForm />
}

export default SmsGuard
