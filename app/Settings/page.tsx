'use client';

import {
  useMemo,
  useState,
} from 'react';

import DashboardLayout from '@/component/layout/DashboardLayout';
import TopbarNote from '@/component/layout/TopbarNote';
import GeneralSettingsForm from '@/component/settings/GeneralSettingsForm';
import NetworkSettingsForm from '@/component/settings/NetworkSettingsForm';
import SettingsActionBar from '@/component/settings/SettingsActionBar';
import SettingsHeader from '@/component/settings/SettingsHeader';
import SettingsTabs from '@/component/settings/SettingsTabs';
import ThresholdSettingsForm from '@/component/settings/ThresholdSettingsForm';
import UserManagementPanel from '@/component/settings/UserManagementPanel';
import { INITIAL_SETTINGS } from '@/data/settingsData';
import type {
  SettingsState,
  SettingsTab,
} from '@/type/settings';

export default function SettingsPage() {
  const [activeTab, setActiveTab] =
    useState<SettingsTab>('general');

  const [savedSettings, setSavedSettings] =
    useState<SettingsState>(
      INITIAL_SETTINGS
    );

  const [draftSettings, setDraftSettings] =
    useState<SettingsState>(
      INITIAL_SETTINGS
    );

  const [message, setMessage] =
    useState<string | null>(null);

  const isDirty = useMemo(() => {
    return (
      JSON.stringify(savedSettings) !==
      JSON.stringify(draftSettings)
    );
  }, [savedSettings, draftSettings]);

  function handleDiscard() {
    setDraftSettings(savedSettings);
    setMessage(
      'Unsaved changes were discarded.'
    );
  }

  function handleApply() {
    setSavedSettings(draftSettings);
    setMessage(
      'Configuration applied successfully.'
    );
  }

  function handleToggleUserStatus(
    userId: string
  ) {
    setDraftSettings((current) => ({
      ...current,
      users: current.users.map((user) =>
        user.id === userId
          ? {
              ...user,
              status:
                user.status === 'active'
                  ? 'inactive'
                  : 'active',
            }
          : user
      ),
    }));

    setMessage(null);
  }

  return (
    <DashboardLayout
      topbar={
        <TopbarNote title="IoT Monitoring and Control System" />
      }
    >
      <div className="space-y-5 p-4 sm:p-6">
        <SettingsHeader />

        <SettingsTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {activeTab === 'general' && (
          <GeneralSettingsForm
            value={draftSettings.general}
            network={draftSettings.network}
            onChange={(general) => {
              setDraftSettings(
                (current) => ({
                  ...current,
                  general,
                })
              );

              setMessage(null);
            }}
          />
        )}

        {activeTab === 'network' && (
          <NetworkSettingsForm
            value={draftSettings.network}
            onChange={(network) => {
              setDraftSettings(
                (current) => ({
                  ...current,
                  network,
                })
              );

              setMessage(null);
            }}
          />
        )}

        {activeTab === 'thresholds' && (
          <ThresholdSettingsForm
            value={
              draftSettings.thresholds
            }
            onChange={(thresholds) => {
              setDraftSettings(
                (current) => ({
                  ...current,
                  thresholds,
                })
              );

              setMessage(null);
            }}
          />
        )}

        {activeTab === 'users' && (
          <UserManagementPanel
            users={draftSettings.users}
            onToggleStatus={
              handleToggleUserStatus
            }
          />
        )}

        <SettingsActionBar
          isDirty={isDirty}
          message={message}
          onDiscard={handleDiscard}
          onApply={handleApply}
        />
      </div>
    </DashboardLayout>
  );
}