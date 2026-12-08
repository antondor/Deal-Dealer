import notifee, {
    AndroidImportance,
    TimestampTrigger,
    TriggerType,
} from '@notifee/react-native';
import { Deal } from '../types/deal';

const CHANNEL_ID = 'deal-deadlines';
const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;

function getNotificationIds(dealId: string): string[] {
    return [`${dealId}-day`, `${dealId}-hour`, `${dealId}-expired`];
}

export async function initNotifications(): Promise<void> {
    try {
        await notifee.requestPermission();
        await notifee.createChannel({
            id: CHANNEL_ID,
            name: 'Deal Deadlines',
            importance: AndroidImportance.HIGH,
        });
    } catch {
        // Ignore if native notification module is unavailable
    }
}

export async function cancelDealNotifications(dealId: string): Promise<void> {
    const ids = getNotificationIds(dealId);
    try {
        await Promise.all(ids.map(id => notifee.cancelNotification(id)));
    } catch {
        // Ignore cancellation errors
    }
}

export async function scheduleDealNotifications(deal: Deal): Promise<void> {
    await cancelDealNotifications(deal.id);

    if (deal.status !== 'active') {
        return;
    }

    const deadlineMs = new Date(deal.deadline).getTime();
    const nowMs = Date.now();

    const scheduleAt = async (
        id: string,
        fireMs: number,
        title: string,
        body: string,
    ): Promise<void> => {
        if (fireMs <= nowMs) {
            return;
        }

        const trigger: TimestampTrigger = {
            type: TriggerType.TIMESTAMP,
            timestamp: fireMs,
        };

        try {
            await notifee.createTriggerNotification(
                {
                    id,
                    title,
                    body,
                    android: {
                        channelId: CHANNEL_ID,
                        pressAction: { id: 'default' },
                    },
                },
                trigger,
            );
        } catch {
            // Ignore scheduling errors
        }
    };

    await Promise.all([
        scheduleAt(
            `${deal.id}-day`,
            deadlineMs - ONE_DAY_MS,
            'Deal reminder: 1 day left',
            `Deal with ${deal.personName} ("${deal.condition}") expires in 24 hours.`,
        ),
        scheduleAt(
            `${deal.id}-hour`,
            deadlineMs - ONE_HOUR_MS,
            'Urgent: 1 hour left',
            `Deal with ${deal.personName} ("${deal.condition}") expires in 1 hour!`,
        ),
        scheduleAt(
            `${deal.id}-expired`,
            deadlineMs,
            'Deal expired',
            `The deadline for your deal with ${deal.personName} ("${deal.condition}") has arrived.`,
        ),
    ]);
}
