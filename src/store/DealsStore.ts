import { makeAutoObservable, runInAction } from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { showPopup } from '../store/PopupStore';
import {
    cancelDealNotifications,
    scheduleDealNotifications,
} from '../utils/notifications';
import { Deal, DealSection, DealStatus } from '../types/deal';

const STORAGE_KEY = '@dealbreaker/deals_v1';

export class DealsStore {
    deals: Deal[] = [];
    isLoading = false;
    nowMs = Date.now();

    constructor() {
        makeAutoObservable(this);
        this.loadDeals();
        setInterval(() => {
            runInAction(() => {
                this.nowMs = Date.now();
            });
        }, 5000);
    }

    get sections(): DealSection[] {
        const activeDeals = this.deals.filter(item => item.status === 'active');
        const closedDeals = this.deals.filter(item => item.status === 'closed');

        const result: DealSection[] = [];

        if (activeDeals.length > 0) {
            result.push({
                title: `Active (${activeDeals.length})`,
                status: 'active',
                data: activeDeals,
            });
        }

        if (closedDeals.length > 0) {
            result.push({
                title: `Closed (${closedDeals.length})`,
                status: 'closed',
                data: closedDeals,
            });
        }

        return result;
    }

    getDealById(id: string): Deal | undefined {
        return this.deals.find(item => item.id === id);
    }

    async loadDeals(): Promise<void> {
        this.isLoading = true;
        try {
            const raw = await AsyncStorage.getItem(STORAGE_KEY);
            const parsed: Deal[] = raw ? JSON.parse(raw) : [];
            runInAction(() => {
                this.deals = parsed;
            });
        } catch {
            showPopup({
                message: 'Failed to load deals',
                type: 'danger',
            });
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }

    private async persistDeals(): Promise<void> {
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.deals));
        } catch {
            showPopup({
                message: 'Failed to save deals',
                type: 'danger',
            });
        }
    }

    async addDeal(input: {
        personName: string;
        personPhone?: string;
        condition: string;
        photoUri?: string;
        deadline: Date;
    }): Promise<Deal> {
        const newDeal: Deal = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            personName: input.personName.trim(),
            personPhone: input.personPhone?.trim(),
            condition: input.condition.trim(),
            photoUri: input.photoUri,
            deadline: input.deadline.toISOString(),
            status: 'active',
            createdAt: new Date().toISOString(),
        };

        this.deals = [newDeal, ...this.deals];
        await this.persistDeals();
        scheduleDealNotifications(newDeal);

        showPopup({
            message: 'Deal saved',
            type: 'success',
        });

        return newDeal;
    }

    async setDealStatus(id: string, status: DealStatus): Promise<void> {
        this.deals = this.deals.map(item =>
            item.id === id ? { ...item, status } : item,
        );
        await this.persistDeals();

        const updated = this.getDealById(id);
        if (updated) {
            scheduleDealNotifications(updated);
        }

        showPopup({
            message:
                status === 'closed'
                    ? 'Deal marked as completed'
                    : 'Deal moved back to active',
            type: 'info',
        });
    }

    async updateDeadline(id: string, deadline: Date): Promise<void> {
        this.deals = this.deals.map(item =>
            item.id === id ? { ...item, deadline: deadline.toISOString() } : item,
        );
        await this.persistDeals();

        const updated = this.getDealById(id);
        if (updated) {
            scheduleDealNotifications(updated);
        }

        showPopup({
            message: 'Deadline extended',
            type: 'success',
        });
    }

    async deleteDeal(id: string): Promise<void> {
        this.deals = this.deals.filter(item => item.id !== id);
        await this.persistDeals();
        cancelDealNotifications(id);

        showPopup({
            message: 'Deal deleted',
            type: 'warning',
        });
    }
}

export const dealsStore = new DealsStore();
