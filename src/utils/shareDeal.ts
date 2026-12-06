import Share from 'react-native-share';
import { Deal } from '../types/deal';

export async function shareDealSummary(deal: Deal): Promise<void> {
    const statusLabel = deal.status === 'active' ? 'Active' : 'Closed';
    const deadlineText = new Date(deal.deadline).toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    const message = [
        `Deal with: ${deal.personName}`,
        `Terms: ${deal.condition}`,
        `Deadline: ${deadlineText}`,
        `Status: ${statusLabel}`,
    ].join('\n');

    const options: {
        title: string;
        message: string;
        url?: string;
    } = {
        title: 'Deal Terms',
        message,
    };

    if (deal.photoUri) {
        options.url = deal.photoUri.startsWith('file://')
            ? deal.photoUri
            : `file://${deal.photoUri}`;
    }

    await Share.open(options);
}