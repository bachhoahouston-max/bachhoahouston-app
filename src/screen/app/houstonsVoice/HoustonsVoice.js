import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share,
  StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';
import {
  CalendarDays, ChartColumn, ChevronRight, CircleCheck, Eye, Lock, MessageCircleMore,
  Share2, ThumbsDown, ThumbsUp, Users,
} from 'lucide-react-native';
import DriverHeader from '../../../Assets/Component/DriverHeader';
import { UserContext } from '../../../../App';
import { fetchPoll, fetchPolls, localized, recordPollView, votePoll } from './houstonsVoiceApi';

const WEB_URL = 'https://www.bachhoahouston.com/houstons-voice';
const ZONE = 'America/Chicago';
const DAY = 24 * 60 * 60 * 1000;
const bannerImage = require('../../../Assets/Images/houstons-voice-banner.jpg');

const colors = {
  green: '#2E7D32',
  greenDark: '#174a1a',
  greenLight: '#e8f6e6',
  greenText: '#1f5e22',
  text: '#111827',
  body: '#4b5563',
  muted: '#6b7280',
  border: '#d1d5db',
  lightBorder: '#f3f4f6',
  footer: '#f7f8f7',
};

const font = {
  regular: 'Roboto-Regular',
  medium: 'Roboto-Medium',
  bold: 'Roboto-Bold',
};

const TONE_STYLES = {
  positive: { Icon: ThumbsUp, icon: '#2E7D32', bar: '#2E7D32', percent: '#2E7D32' },
  negative: { Icon: ThumbsDown, icon: '#E53935', bar: '#F97316', percent: '#F97316' },
  neutral: { Icon: MessageCircleMore, icon: '#F97316', bar: '#FACC15', percent: '#EAB308' },
};
const EXTRA_COLORS = ['#0EA5E9', '#8B5CF6', '#EC4899', '#14B8A6', '#64748B'];

function optionStyle(option, index) {
  const style = TONE_STYLES[option.tone] || TONE_STYLES.neutral;
  // Beyond the first few neutral options, give each bar its own color so results stay readable
  if (option.tone === 'neutral' && index >= 3) {
    const color = EXTRA_COLORS[index % EXTRA_COLORS.length];
    return { ...style, bar: color, percent: color };
  }
  return style;
}

function useFormatDate() {
  const { i18n } = useTranslation();
  const locale = i18n.language?.toLowerCase().startsWith('vi') ? 'vi-VN' : 'en-US';
  return useCallback(value => {
    const date = new Date(value);
    try {
      return date.toLocaleDateString(locale, {
        month: 'short', day: 'numeric', year: 'numeric', timeZone: ZONE,
      });
    } catch {
      return date.toDateString();
    }
  }, [locale]);
}

// Views are counted once per app session, so reopening a poll does not add to it
const viewedPolls = new Set();

function StatusBadge({ status }) {
  const { t } = useTranslation();
  if (status === 'live') {
    return (
      <View style={[styles.badge, { backgroundColor: colors.greenLight }]}>
        <View style={styles.liveDot} />
        <Text style={[styles.badgeText, { color: colors.greenText }]}>{t('Live')}</Text>
      </View>
    );
  }
  if (status === 'upcoming') {
    return (
      <View style={[styles.badge, { backgroundColor: '#eff6ff' }]}>
        <CalendarDays size={14} color="#1d4ed8" />
        <Text style={[styles.badgeText, { color: '#1d4ed8' }]}>{t('Coming Soon')}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.badge, { backgroundColor: '#f3f4f6' }]}>
      <Text style={[styles.badgeText, { color: '#4b5563' }]}>{t('Ended')}</Text>
    </View>
  );
}

function FooterItem({ Icon, title, description, onPress }) {
  const content = (
    <>
      <Icon size={24} color={colors.green} strokeWidth={1.8} />
      <View style={styles.footerCopy}>
        <Text numberOfLines={1} style={styles.footerTitle}>{title}</Text>
        <Text numberOfLines={2} style={styles.footerDescription}>{description}</Text>
      </View>
    </>
  );
  if (!onPress) return <View style={styles.footerItem}>{content}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.footerItem}>
      {content}
    </Pressable>
  );
}

function PollCard({ poll, onVoted }) {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const formatDate = useFormatDate();
  const [user] = useContext(UserContext);
  const isSignedIn = Boolean(user?.token);
  const [selected, setSelected] = useState(poll.myVote?.option || '');
  const [feedback, setFeedback] = useState(poll.myVote?.feedback || '');
  const [submitting, setSubmitting] = useState(false);
  const [views, setViews] = useState(poll.views || 0);

  useEffect(() => {
    setSelected(poll.myVote?.option || '');
    setFeedback(poll.myVote?.feedback || '');
  }, [poll._id, poll.myVote?.option, poll.myVote?.feedback]);

  useEffect(() => {
    setViews(poll.views || 0);
    if (poll.status !== 'live' || viewedPolls.has(poll._id)) return;
    viewedPolls.add(poll._id);
    recordPollView(poll._id).then(total => {
      if (total !== null) setViews(total);
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poll._id]);

  const isLive = poll.status === 'live';
  const question = localized(poll, 'question', i18n.language);
  // The poll's own description, or the standard invitation when it has none
  const description = localized(poll, 'description', i18n.language)
    || t('Bách Hoá Houston wants to hear your opinion.');
  const votedOption = poll.options.find(option => String(option._id) === String(poll.myVote?.option));
  const unchanged = Boolean(poll.myVote)
    && selected === poll.myVote.option
    && feedback.trim() === (poll.myVote.feedback || '');
  const daysLeft = Math.max(Math.ceil((new Date(poll.endDate) - Date.now()) / DAY), 0);
  const columns = poll.options.length >= 5 ? 3 : poll.options.length === 3 ? 3 : 2;

  const signIn = () => navigation.navigate('Auth', { screen: 'SignIn' });

  const submitVote = async () => {
    if (!isSignedIn) {
      signIn();
      return;
    }
    if (!selected) {
      Toast.show({ type: 'error', text1: t('Choose an option to vote') });
      return;
    }
    setSubmitting(true);
    try {
      const updated = await votePoll(poll._id, selected, feedback.trim());
      onVoted(updated);
      Toast.show({
        type: 'success',
        text1: poll.myVote ? t('Your vote has been updated') : t('Thank you for voting!'),
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: error?.message || t('Unable to save your vote. Please try again.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const share = async () => {
    try {
      await Share.share({ message: `${question}\n${WEB_URL}/${poll._id}`, url: `${WEB_URL}/${poll._id}` });
    } catch {
      // Closing the share sheet is not an error
    }
  };

  let actionLabel = t('Submit Vote');
  if (!isSignedIn) actionLabel = t('Sign in to Vote');
  else if (poll.myVote) actionLabel = t('Update Vote');

  let dateTitle = t('Ended');
  let dateDescription = formatDate(poll.endDate);
  if (poll.status === 'live') {
    dateTitle = daysLeft <= 1 ? t('Last day') : t('{{count}} days left', { count: daysLeft });
    dateDescription = t('until {{date}}', { date: formatDate(poll.endDate) });
  } else if (poll.status === 'upcoming') {
    dateTitle = t('Starts');
    dateDescription = formatDate(poll.startDate);
  }

  const buttonDisabled = submitting || (isSignedIn && (!selected || unchanged));

  return (
    <View style={styles.card}>
      <View style={styles.cardBody}>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: colors.greenLight }]}>
            <ChartColumn size={14} color={colors.green} strokeWidth={3} />
            <Text style={[styles.badgeText, styles.upper, { color: '#1f3d1f', fontFamily: font.bold }]}>
              {t('Community Poll')}
            </Text>
          </View>
          <StatusBadge status={poll.status} />
        </View>

        <View style={styles.headRow}>
          <View style={styles.headCopy}>
            <Text accessibilityRole="header" style={styles.question}>{question}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          {!!poll.image && <Image source={{ uri: poll.image }} style={styles.pollImage} />}
        </View>

        <View accessibilityRole="radiogroup" style={styles.options}>
          {poll.options.map((option, index) => {
            const { Icon, icon } = optionStyle(option, index);
            const active = String(selected) === String(option._id);
            return (
              <View key={option._id} style={{ width: `${100 / columns}%`, padding: 4 }}>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active, disabled: !isLive || submitting }}
                  disabled={!isLive || submitting}
                  onPress={() => setSelected(String(option._id))}
                  style={({ pressed }) => [
                    styles.option,
                    active && styles.optionActive,
                    !isLive && !active && styles.optionDimmed,
                    pressed && styles.pressed,
                  ]}>
                  <Icon size={20} color={icon} strokeWidth={1.8} />
                  <Text style={styles.optionLabel}>{localized(option, 'label', i18n.language)}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        {isLive && isSignedIn && poll.allowFeedback && (
          <View style={styles.feedbackBlock}>
            <Text style={styles.feedbackLabel}>{t('Add a comment (optional)')}</Text>
            <TextInput
              multiline
              maxLength={1000}
              value={feedback}
              onChangeText={setFeedback}
              placeholder={t('Share more about your opinion...')}
              placeholderTextColor="#9ca3af"
              style={styles.feedbackInput}
            />
          </View>
        )}

        {votedOption && (
          <View style={styles.votedRow}>
            <CircleCheck size={16} color={colors.greenText} />
            <Text style={styles.votedText}>
              {t('You voted: {{option}}', { option: localized(votedOption, 'label', i18n.language) })}
            </Text>
          </View>
        )}

        {isLive ? (
          <Pressable
            accessibilityRole="button"
            disabled={buttonDisabled}
            onPress={submitVote}
            style={({ pressed }) => [
              styles.submit,
              buttonDisabled && styles.submitDisabled,
              pressed && styles.pressed,
            ]}>
            {submitting
              ? <ActivityIndicator color="#fff" />
              : (
                <>
                  {!isSignedIn && <Lock size={18} color="#fff" />}
                  <Text style={styles.submitText}>{actionLabel}</Text>
                </>
              )}
          </Pressable>
        ) : (
          <View style={styles.closedNotice}>
            <Text style={styles.closedText}>
              {poll.status === 'upcoming'
                ? t('Voting opens on {{date}}', { date: formatDate(poll.startDate) })
                : t('This poll has ended')}
            </Text>
          </View>
        )}

        <View style={styles.results}>
          <View style={styles.resultsHeader}>
            <ChartColumn size={28} color={colors.green} strokeWidth={3} />
            <View style={styles.flex}>
              <Text style={styles.resultsTitle}>{t('Poll Results')}</Text>
              <View style={styles.resultsMeta}>
                <Text style={styles.resultsMetaText}>
                  {t('{{total}} total votes', { total: poll.totalVotes.toLocaleString() })}
                </Text>
                <View style={styles.viewsRow}>
                  <Eye size={16} color={colors.muted} strokeWidth={2} />
                  <Text style={styles.resultsMetaText}>
                    {t('{{total}} total views', { total: views.toLocaleString() })}
                  </Text>
                </View>
              </View>
            </View>
          </View>
          {poll.options.map((option, index) => {
            const style = optionStyle(option, index);
            return (
              <View key={option._id} style={styles.resultRow}>
                <Text style={styles.resultLabel}>{localized(option, 'label', i18n.language)}</Text>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${option.percent}%`, backgroundColor: style.bar }]} />
                </View>
                <Text style={[styles.resultPercent, { color: style.percent }]}>{option.percent}%</Text>
              </View>
            );
          })}
          {poll.isSealed && !!poll.verificationCode && (
            <Text style={styles.sealed}>
              {t('Final results, sealed when the poll closed. Verification code: {{code}}', {
                code: poll.verificationCode,
              })}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <FooterItem Icon={Users} title={poll.totalVotes.toLocaleString()} description={t('total votes')} />
        <View style={styles.footerDivider} />
        <FooterItem Icon={CalendarDays} title={dateTitle} description={dateDescription} />
        <View style={styles.footerDivider} />
        <FooterItem Icon={Share2} title={t('Share')} description={t('Invite others to vote')} onPress={share} />
      </View>
    </View>
  );
}

function OtherPollRow({ poll, onPress }) {
  const { t, i18n } = useTranslation();
  const formatDate = useFormatDate();
  let meta = t('{{total}} total votes', { total: poll.totalVotes.toLocaleString() });
  if (poll.status === 'upcoming') meta = t('Starts on {{date}}', { date: formatDate(poll.startDate) });
  else if (poll.status === 'live') meta = t('Open until {{date}}', { date: formatDate(poll.endDate) });

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.otherRow, pressed && styles.pressed]}>
      {!!poll.image && <Image source={{ uri: poll.image }} style={styles.otherImage} />}
      <View style={styles.flex}>
        <StatusBadge status={poll.status} />
        <Text numberOfLines={2} style={styles.otherQuestion}>
          {localized(poll, 'question', i18n.language)}
        </Text>
        <Text style={styles.otherMeta}>{meta}</Text>
      </View>
      <ChevronRight size={20} color={colors.muted} />
    </Pressable>
  );
}

// Houston's Voice: the featured poll (or the one opened from the list) and the other published polls
export default function HoustonsVoice({ route }) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const pollId = route?.params?.pollId;
  const [polls, setPolls] = useState(null);
  const [single, setSingle] = useState(null);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setError('');
    try {
      // A poll that is hidden or missing shows a message instead of failing the whole page
      const [list, one] = await Promise.all([
        fetchPolls(),
        pollId ? fetchPoll(pollId).catch(() => null) : Promise.resolve(null),
      ]);
      if (request !== requestRef.current) return;
      setPolls(list);
      setSingle(one);
    } catch (err) {
      if (request === requestRef.current) setError(err?.message || t('Unable to load polls'));
    }
  }, [pollId, t]);

  // Reload on focus so a vote or a sign-in made elsewhere is reflected
  useFocusEffect(useCallback(() => {
    load();
    return () => {
      requestRef.current += 1;
    };
  }, [load]));

  const featured = useMemo(() => (pollId ? single : polls?.[0] || null), [pollId, single, polls]);
  const others = (polls || []).filter(poll => poll._id !== featured?._id);
  const visibleOthers = showAll ? others : others.slice(0, 3);

  const onVoted = updated => {
    setPolls(current => current?.map(poll => (poll._id === updated._id ? updated : poll)) || current);
    if (single?._id === updated._id) setSingle(updated);
  };

  const contentWidth = Math.min(width, 768) - 20;

  return (
    <View style={styles.screen}>
      <DriverHeader item={t("Houston's Voice")} showback />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={[styles.column, { width: contentWidth }]}>
            <Image
              accessibilityLabel={t("Houston's Voice — Community Polls, Feedback, A Better Houston Together")}
              source={bannerImage}
              style={[styles.banner, { height: contentWidth * (399 / 2036) }]}
              resizeMode="cover"
            />

            {error ? (
              <View accessibilityRole="alert" style={styles.message}>
                <Text style={styles.messageText}>{error}</Text>
                <Pressable accessibilityRole="button" onPress={load}>
                  <Text style={styles.retry}>{t('Retry')}</Text>
                </Pressable>
              </View>
            ) : polls === null ? (
              <View style={styles.skeleton}>
                <ActivityIndicator color={colors.green} />
              </View>
            ) : !featured ? (
              <View style={styles.message}>
                <Text style={styles.messageText}>
                  {pollId
                    ? t('This poll is not available.')
                    : t('There are no community polls right now. Please check back soon.')}
                </Text>
              </View>
            ) : (
              <PollCard key={featured._id} poll={featured} onVoted={onVoted} />
            )}

            {others.length > 0 && (
              <View style={styles.othersSection}>
                <View style={styles.othersHeader}>
                  <Text style={styles.othersTitle}>{t('Other Polls')}</Text>
                  {others.length > 3 && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setShowAll(value => !value)}
                      style={styles.viewAll}>
                      <Text style={styles.viewAllText}>{showAll ? t('Show Less') : t('View All')}</Text>
                      <ChevronRight
                        size={16}
                        color={colors.green}
                        style={showAll ? styles.chevronOpen : undefined}
                      />
                    </Pressable>
                  )}
                </View>
                {visibleOthers.map(poll => (
                  <OtherPollRow
                    key={poll._id}
                    poll={poll}
                    onPress={() => navigation.push('HoustonsVoice', { pollId: poll._id })}
                  />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const shadow = {
  elevation: 2,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 3,
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f6f7f6' },
  flex: { flex: 1 },
  content: { alignItems: 'center', paddingTop: 10, paddingBottom: 28 },
  column: { gap: 10 },
  pressed: { opacity: 0.8 },
  upper: { textTransform: 'uppercase' },
  banner: { width: '100%', borderRadius: 16 },

  card: {
    ...shadow,
    overflow: 'hidden',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.lightBorder,
    backgroundColor: '#fff',
  },
  cardBody: { padding: 12 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, includeFontPadding: false },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green },

  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  headCopy: { flex: 1 },
  question: {
    fontFamily: font.bold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.greenDark,
    includeFontPadding: false,
  },
  description: {
    marginTop: 4,
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 18,
    color: '#4b5563',
    includeFontPadding: false,
  },
  pollImage: { width: 110, height: 110, borderRadius: 12 },

  options: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, marginHorizontal: -4 },
  option: {
    ...shadow,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  optionActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
  optionDimmed: { opacity: 0.7 },
  optionLabel: {
    flexShrink: 1,
    textAlign: 'center',
    fontFamily: font.medium,
    fontSize: 16,
    lineHeight: 20,
    color: colors.text,
    includeFontPadding: false,
  },

  feedbackBlock: { marginTop: 10 },
  feedbackLabel: {
    marginBottom: 4,
    fontFamily: font.medium,
    fontSize: 13,
    color: '#374151',
    includeFontPadding: false,
  },
  feedbackInput: {
    minHeight: 64,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    textAlignVertical: 'top',
    fontFamily: font.regular,
    fontSize: 14,
    color: colors.text,
  },

  votedRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  votedText: { flex: 1, fontFamily: font.medium, fontSize: 13, color: colors.greenText },

  submit: {
    height: 42,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    backgroundColor: colors.green,
  },
  submitDisabled: { opacity: 0.5 },
  submitText: { fontFamily: font.medium, fontSize: 16, color: '#fff', includeFontPadding: false },
  closedNotice: {
    height: 42,
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: '#f3f4f6',
  },
  closedText: { fontFamily: font.medium, fontSize: 14, color: '#4b5563' },

  results: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.lightBorder },
  resultsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  resultsTitle: { fontFamily: font.bold, fontSize: 18, lineHeight: 22, color: colors.text },
  resultsMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12 },
  resultsMetaText: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: colors.muted },
  viewsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  resultLabel: {
    width: '34%',
    fontFamily: font.medium,
    fontSize: 14,
    lineHeight: 18,
    color: colors.text,
    includeFontPadding: false,
  },
  track: { flex: 1, height: 8, overflow: 'hidden', borderRadius: 999, backgroundColor: '#f3f4f6' },
  fill: { height: '100%', borderRadius: 999 },
  resultPercent: {
    width: 44,
    textAlign: 'right',
    fontFamily: font.bold,
    fontSize: 14,
    includeFontPadding: false,
  },
  sealed: { marginTop: 4, fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: colors.muted },

  footer: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: colors.footer },
  footerItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  footerCopy: { flexShrink: 1 },
  footerTitle: { fontFamily: font.bold, fontSize: 12, lineHeight: 16, color: colors.text },
  footerDescription: { fontFamily: font.regular, fontSize: 11, lineHeight: 14, color: colors.muted },
  footerDivider: { width: 1, alignSelf: 'stretch', backgroundColor: '#e5e7eb' },

  message: {
    alignItems: 'center',
    gap: 6,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  messageText: { textAlign: 'center', fontFamily: font.regular, fontSize: 14, color: '#374151' },
  retry: { fontFamily: font.bold, fontSize: 14, color: colors.green, textDecorationLine: 'underline' },
  skeleton: {
    height: 320,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#fff',
  },

  othersSection: { marginTop: 2, gap: 10 },
  othersHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  othersTitle: { fontFamily: font.bold, fontSize: 20, lineHeight: 24, color: colors.text },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  viewAllText: { fontFamily: font.medium, fontSize: 14, color: colors.green },
  chevronOpen: { transform: [{ rotate: '90deg' }] },
  otherRow: {
    ...shadow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.lightBorder,
    backgroundColor: '#fff',
  },
  otherImage: { width: 96, height: 72, borderRadius: 12 },
  otherQuestion: {
    marginTop: 4,
    fontFamily: font.medium,
    fontSize: 14,
    lineHeight: 18,
    color: colors.text,
  },
  otherMeta: { marginTop: 2, fontFamily: font.regular, fontSize: 12, color: colors.muted },
});
