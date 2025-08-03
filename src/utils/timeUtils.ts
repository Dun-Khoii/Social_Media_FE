import { formatDistanceToNow } from 'date-fns';
import { enUS } from 'date-fns/locale';

export const formatRelativeTime = (dateString: string): string => {
  return formatDistanceToNow(new Date(dateString), { 
    addSuffix: true, 
    locale: enUS 
  });
};