import type { PermissionFlagsBits } from 'discord.js';

export const ONE_MINUTE_IN_SECONDS = 60;
export const ONE_HOUR_IN_SECONDS = ONE_MINUTE_IN_SECONDS * 60;
export const ONE_DAY_IN_SECONDS = ONE_HOUR_IN_SECONDS * 24;

export const ONE_MINUTE_IN_MILLISECONDS = 60 * 1000;
export const ONE_HOUR_IN_MILLISECONDS = ONE_MINUTE_IN_MILLISECONDS * 60;
export const ONE_DAY_IN_MILLISECONDS = ONE_HOUR_IN_MILLISECONDS * 24;

export const DISCORD_PERMISSIONS = {
  Administrator: 'Administrator',
  ViewAuditLog: 'View Audit Log',
  ViewGuildInsights: 'View Guild Insights',
  ManageGuild: 'Manage Guild',
  ManageRoles: 'Manage Roles',
  ManageChannels: 'Manage Channels',
  KickMembers: 'Kick Members',
  BanMembers: 'Ban Members',
  CreateInstantInvite: 'Create Instant Invite',
  ChangeNickname: 'Change Nickname',
  ManageNicknames: 'Manage Nicknames',
  ManageEmojisAndStickers: 'Manage Emojis And Stickers',
  ManageWebhooks: 'Manage Webhooks',
  ViewChannel: 'View Channel',
  SendMessages: 'Send Messages',
  SendTTSMessages: 'Send TTS Messages',
  ManageMessages: 'Manage Messages',
  EmbedLinks: 'Embed Links',
  AttachFiles: 'Attach Files',
  ReadMessageHistory: 'Read Message History',
  MentionEveryone: 'Mention Everyone',
  UseExternalEmojis: 'Use External Emojis',
  AddReactions: 'Add Reactions',
  Connect: 'Connect',
  Speak: 'Speak',
  Stream: 'Stream',
  MuteMembers: 'Mute Members',
  DeafenMembers: 'Deafen Members',
  MoveMembers: 'Move Members',
  UseVAD: 'Use VAD',
  PrioritySpeaker: 'Priority Speaker',
  SendPolls: 'Send Polls',
  ManageGuildExpressions: 'Manage Guild Expressions',
  UseApplicationCommands: 'Use Application Commands',
  RequestToSpeak: 'Request To Speak',
  ManageEvents: 'Manage Events',
  ManageThreads: 'Manage Threads',
  CreatePublicThreads: 'Create Public Threads',
  CreatePrivateThreads: 'Create Private Threads',
  UseExternalStickers: 'Use External Stickers',
  SendMessagesInThreads: 'Send Messages In Threads',
  UseEmbeddedActivities: 'Use Embedded Activities',
  ModerateMembers: 'Moderate Members',
  ViewCreatorMonetizationAnalytics: 'View Creator Monetization Analytics',
  UseSoundboard: 'Use Soundboard',
  CreateGuildExpressions: 'Create Guild Expressions',
  CreateEvents: 'Create Events',
  UseExternalSounds: 'Use External Sounds',
  SendVoiceMessages: 'Send Voice Messages',
  UseExternalApps: 'Use External Apps',
  PinMessages: 'Pin Messages',
  BypassSlowmode: 'Bypass Slowmode',
} as const satisfies Record<keyof typeof PermissionFlagsBits, string>;
