import { useState, useEffect, useRef } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Dimensions, Modal, Animated, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

const supabaseUrl = 'https://vzsxkbaphnffxidhoybj.supabase.co';
const supabaseKey = 'sb_publishable_mEu-3CAJzjKtqXpCwLzxgg_R3jrP2u_';

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { storage: ExpoSecureStoreAdapter, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false,
    shouldShowBanner: true, shouldShowList: true,
  }),
});

const { width } = Dimensions.get('window');
const C = {
  bg: '#0F1923', card: '#1A2634', card2: '#223040', border: '#2E4057',
  text: '#FFFFFF', muted: '#8BA4BA', green: '#26C281', blue: '#1CB0F6',
  purple: '#CE82FF', yellow: '#FFD900', orange: '#FF9600', red: '#FF4B4B',
};
const FREE_LESSONS = 1;

const DAILY_QUESTIONS = [
  { id: 'dq-1', q: 'What does a long upper wick on a candle signal?', opts: ['Strong bullish momentum', 'Price rejected from higher levels', 'Always a buy signal', 'Volume spike'], ans: 1, explain: 'Long upper wicks = price was pushed up but rejected hard. Bears won that battle.' },
  { id: 'dq-2', q: 'Gold and DXY (US Dollar) have what kind of relationship?', opts: ['They move together', 'Inverse — when dollar up, gold down', 'No relationship', 'Only weekly correlation'], ans: 1, explain: 'Gold and USD are inversely correlated. Strong dollar = weaker gold price.' },
  { id: 'dq-3', q: 'What is the minimum R:R ratio most pros recommend?', opts: ['1:0.5', '1:1', '1:2', '1:5'], ans: 2, explain: '1:2 means risking $1 to make $2. At this ratio you only need to be right 40% of the time to be profitable.' },
  { id: 'dq-4', q: 'A stop hunt on gold means...', opts: ['Price moves smoothly upward', 'Price spikes past a key level to clear stops, then reverses', 'Volume disappears', 'A trend is continuing'], ans: 1, explain: 'Stop hunts = institutions clearing retail stops before the real move begins.' },
  { id: 'dq-5', q: 'What does HTF mean in trading?', opts: ['High Trade Frequency', 'Higher TimeFrame', 'Hard To Find', 'Heavy Trading Flow'], ans: 1, explain: 'HTF = Higher TimeFrame. Used for bias direction before dropping to LTF for entries.' },
  { id: 'dq-6', q: 'A Hammer candle at the bottom of a downtrend suggests...', opts: ['Continue shorting', 'Possible bullish reversal', 'Do nothing', 'Trend is speeding up'], ans: 1, explain: 'Hammers = long lower wick showing bulls rejected the low. At support = high-probability long setup.' },
  { id: 'dq-7', q: 'Best time to trade XAU/USD for maximum liquidity?', opts: ['Sydney open', 'Tokyo session only', 'London-New York overlap', 'Sunday midnight'], ans: 2, explain: 'London-NY overlap (1pm-5pm GMT) = highest volume and cleanest moves on gold.' },
  { id: 'dq-8', q: 'What is an Order Block in SMC?', opts: ['Any support level', 'The last candle before a significant impulsive move', 'A moving average', 'A chart pattern'], ans: 1, explain: 'OB = the final candle before institutional momentum. Price often returns to these zones.' },
  { id: 'dq-9', q: 'Revenge trading is dangerous because...', opts: ['It always works', 'You\'re trading emotions not setups, leading to bigger losses', 'Brokers block it', 'It wastes time'], ans: 1, explain: 'Revenge trades = emotional decisions, not analysis. One loss becomes many.' },
  { id: 'dq-10', q: 'In a prop firm challenge, what should your PERSONAL daily stop be?', opts: ['Equal to the firm limit', 'Half the firm limit for safety buffer', 'No personal stop needed', 'Double the firm limit'], ans: 1, explain: 'Setting your personal stop at half the firm limit prevents accidentally breaching their rules.' },
  { id: 'dq-11', q: 'A Fair Value Gap (FVG) represents...', opts: ['A completed trend', 'Price inefficiency — area moved through too fast', 'A support level', 'A news event'], ans: 1, explain: 'FVGs = inefficiency left by fast institutional moves. Markets tend to return to fill these.' },
  { id: 'dq-12', q: 'What does FOMO stand for in trading?', opts: ['Follow Orders, Make Output', 'Fear Of Missing Out', 'First Order Market Operation', 'Fast Order Management'], ans: 1, explain: 'FOMO = Fear Of Missing Out. Causes traders to chase moves and enter late — almost always badly.' },
  { id: 'dq-13', q: 'Top-down analysis means...', opts: ['Starting with the smallest timeframe', 'Starting with higher timeframes for bias, then lower for entry', 'Only using one timeframe', 'Ignoring the daily chart'], ans: 1, explain: 'HTF gives you direction. LTF gives you timing. Always start at the top and work down.' },
  { id: 'dq-14', q: 'A Doji candle signals...', opts: ['Strong bullish move', 'Strong bearish move', 'Market indecision', 'Volume spike'], ans: 2, explain: 'Doji = open ≈ close. Neither bulls nor bears won. After a trend = warning signal.' },
  { id: 'dq-15', q: 'What is the Asia session high/low useful for?', opts: ['Nothing important', 'Key levels London will likely sweep before the real move', 'Only for forex pairs', 'Setting weekly targets'], ans: 1, explain: 'Asia range = coiling spring. London often sweeps one side before the real directional move.' },
  { id: 'dq-16', q: 'Smart money (institutions) create stop hunts to...', opts: ['Frustrate retail traders', 'Access liquidity from retail stop losses to fill their large orders', 'Manipulate prices randomly', 'Test broker systems'], ans: 1, explain: 'Retail stops = liquidity pools. Institutions need this liquidity to fill massive position sizes.' },
  { id: 'dq-17', q: 'A 3-day funded account challenge loss streak. You should...', opts: ['Double lot size to recover', 'Stop trading, review your process, come back tomorrow', 'Switch to a different pair', 'Trade 24 hours straight'], ans: 1, explain: 'Stopping after losses protects the funded account. Preservation is the priority during challenges.' },
  { id: 'dq-18', q: 'Price is below the MA9. This signals...', opts: ['Bullish momentum — buy now', 'Bearish momentum — bias short', 'MA9 is irrelevant', 'Always means sell everything'], ans: 1, explain: 'Price below MA9 = bearish momentum. Bias short until price reclaims above MA9.' },
  { id: 'dq-19', q: 'What makes a Pin Bar a high-probability signal?', opts: ['It\'s a common pattern', 'Long wick showing strong rejection, at a key S/R level', 'It only works on gold', 'Pin bars always work'], ans: 1, explain: 'Pin bar + key level = confluence. The rejection AND the location agree = higher probability.' },
  { id: 'dq-20', q: 'Why do consistent traders often seem "boring"?', opts: ['They don\'t enjoy trading', 'Same rules, same process, same risk every day = disciplined consistency', 'They trade infrequently', 'They only trade one pair'], ans: 1, explain: 'Boring = disciplined. Consistent rules executed consistently = consistent results over time.' },
  { id: 'dq-21', q: 'In swing trading, where should your stop loss go?', opts: ['10 pips below entry', 'Where the trade thesis is invalidated — beyond a key swing level', 'Random round number', 'No stops on swings'], ans: 1, explain: 'Stop = where you\'re provably wrong. Below the last significant swing low for a long trade.' },
  { id: 'dq-22', q: 'Gold\'s weekly bias is typically set...', opts: ['Friday afternoon', 'Monday-Tuesday as institutions build positions', 'Wednesday mid-session', 'Randomly throughout week'], ans: 1, explain: 'Institutions build weekly positions Monday-Tuesday. This early action often defines the week\'s direction.' },
  { id: 'dq-23', q: 'What is liquidity in SMC terms?', opts: ['Cash in your account', 'Stop losses and pending orders that institutions need to fill their positions', 'Trading volume only', 'Market depth'], ans: 1, explain: 'In SMC, liquidity = the clusters of stop losses retail traders place at obvious levels. Institutions hunt these.' },
  { id: 'dq-24', q: 'Inside bar pattern signals...', opts: ['Strong momentum continuation', 'Consolidation — a significant move is coming', 'Always sell signal', 'Low volume only'], ans: 1, explain: 'Inside bar = market coiling. Breakout of the mother bar = trigger for the next significant move.' },
  { id: 'dq-25', q: 'A trading edge is...', opts: ['Always winning trades', 'A setup statistically profitable over many trades', 'A secret strategy', 'Using the best indicators'], ans: 1, explain: 'Edge = statistical advantage over time. You don\'t win every trade, but 100 trades = net positive.' },
  { id: 'dq-26', q: 'Why check the economic calendar before trading gold?', opts: ['It\'s not necessary', 'News events cause massive unpredictable gold spikes', 'Only for stocks', 'Calendars are unreliable'], ans: 1, explain: 'NFP, CPI, Fed decisions = massive gold moves in seconds. Always check before opening positions.' },
  { id: 'dq-27', q: 'A Bullish Engulfing candle means...', opts: ['Small green candle appears', 'Large green candle fully covers the previous red candle', 'Price going down', 'Volume dropped significantly'], ans: 1, explain: 'Bullish engulfing = bulls overwhelmed bears completely in one candle. Strong momentum shift signal.' },
  { id: 'dq-28', q: 'Best daily profit target during a funded challenge?', opts: ['5-10% per day', '0.5-1% per day consistently', 'No target at all', 'Must profit every single day'], ans: 1, explain: '0.5-1% daily is sustainable and safe. Greedy targets cause rule breaches. Slow and steady wins.' },
  { id: 'dq-29', q: 'What does confluence mean in trading?', opts: ['Trading one signal only', 'Multiple signals agreeing at the same level', 'Following other traders', 'Trading against the trend'], ans: 1, explain: 'Confluence = multiple factors lining up. HTF level + LTF pattern + momentum = high probability.' },
  { id: 'dq-30', q: 'The London session is important because...', opts: ['It\'s the quietest session', 'It has the most institutional participation and volatility', 'Only EUR pairs move', 'It\'s the shortest session'], ans: 1, explain: 'London = most institutional flow = most volatility. Best setups of the day often form here.' },
  { id: 'dq-31', q: 'What is support in technical analysis?', opts: ['A price level where sellers dominate', 'A price level where buyers step in to prevent further falls', 'A random price point', 'Only valid on daily charts'], ans: 1, explain: 'Support = demand zone. Buyers willing to buy here create a floor that price tends to bounce from.' },
  { id: 'dq-32', q: 'A currency pair\'s "spread" refers to...', opts: ['The daily price range', 'The difference between bid and ask price — your entry cost', 'The leverage available', 'The overnight fee'], ans: 1, explain: 'Spread = bid minus ask. It\'s the broker\'s fee built into the price. Tighter spreads = lower trading costs.' },
  { id: 'dq-33', q: 'What does the Federal Reserve (Fed) control?', opts: ['Gold prices directly', 'US interest rates and monetary policy', 'Forex market hours', 'Stock market opening prices'], ans: 1, explain: 'The Fed sets US interest rates and controls monetary policy. Fed decisions move USD, gold, and all markets.' },
  { id: 'dq-34', q: 'Role reversal in TA means...', opts: ['Changing your trading strategy', 'Broken support becomes resistance, broken resistance becomes support', 'Reversing a trade direction', 'Switching timeframes'], ans: 1, explain: 'Role reversal = one of TA\'s most reliable concepts. Old floors become ceilings and vice versa.' },
  { id: 'dq-35', q: 'What is the "spread" cost on a 1 standard lot EUR/USD with 2 pip spread?', opts: ['$2', '$20', '$200', '$0.20'], ans: 1, explain: '1 standard lot = $10 per pip. 2 pip spread × $10 = $20 cost to enter. Always factor spreads into your R:R.' },
  { id: 'dq-36', q: 'Fibonacci retracement levels are used for...', opts: ['Predicting exact reversal prices', 'Identifying potential support/resistance zones within a trend pullback', 'Setting stop losses only', 'Determining lot size'], ans: 1, explain: 'Fibonacci levels (38.2%, 50%, 61.8%) often act as pullback support in trends. Confluence with other signals = high probability.' },
  { id: 'dq-37', q: 'A "Death Cross" occurs when...', opts: ['Price breaks a key support', 'The 50MA crosses below the 200MA — bearish signal', 'Volume drops to zero', 'A trader loses their account'], ans: 1, explain: 'Death Cross = 50MA below 200MA. Long-term bearish signal that institutions watch. Opposite of Golden Cross.' },
  { id: 'dq-38', q: 'Bitcoin\'s maximum supply is...', opts: ['Unlimited', '100 million', '21 million', '1 billion'], ans: 2, explain: 'Bitcoin\'s 21 million cap is hard-coded. This fixed scarcity is fundamental to its value proposition.' },
  { id: 'dq-39', q: 'What causes a currency to strengthen?', opts: ['Lower interest rates', 'Higher interest rates and strong economic data', 'More currency being printed', 'Weaker trade balance'], ans: 1, explain: 'Higher rates attract foreign investment (better returns), increasing demand for the currency = strengthens it.' },
  { id: 'dq-40', q: 'A "Golden Cross" occurs when...', opts: ['Gold breaks all-time highs', 'The 50MA crosses above the 200MA — bullish signal', 'Price hits a Fibonacci level', 'Volume reaches maximum'], ans: 1, explain: 'Golden Cross = 50MA above 200MA. Long-term bullish signal widely watched by institutional traders.' },
  { id: 'dq-41', q: 'In options trading, a "Call" option gives you the right to...', opts: ['Sell at a set price', 'Buy at a set price', 'Do nothing', 'Receive a dividend'], ans: 1, explain: 'Call = right to buy. Put = right to sell. As a buyer you\'re not obligated — you choose whether to exercise.' },
  { id: 'dq-42', q: 'What is "time decay" (Theta) in options?', opts: ['Options gain value over time', 'Options lose value daily as expiry approaches', 'Time has no effect', 'Only affects puts'], ans: 1, explain: 'Theta = daily value erosion. Options buyers fight against time. Every day closer to expiry = less time value.' },
  { id: 'dq-43', q: 'A Head and Shoulders pattern signals...', opts: ['Bullish continuation', 'Trend reversal from bullish to bearish', 'Sideways market', 'Volume surge'], ans: 1, explain: 'H&S = classic reversal pattern. Left shoulder, higher head, right shoulder. Break of neckline confirms reversal.' },
  { id: 'dq-44', q: 'What does "going long" mean?', opts: ['Trading for a long time', 'Buying — profiting when price rises', 'Using high leverage', 'Trading on higher timeframes'], ans: 1, explain: 'Long = buy position. You profit if price goes up. Short = sell position. You profit if price goes down.' },
  { id: 'dq-45', q: 'NFP (Non-Farm Payrolls) is released...', opts: ['Every Monday at market open', 'First Friday of each month at 8:30am EST', 'Last Friday of each month', 'Every Wednesday'], ans: 1, explain: 'NFP = first Friday of each month. One of the highest-impact events for USD, gold, and all major pairs.' },
  { id: 'dq-46', q: 'What is a "pip" in forex?', opts: ['A type of candlestick', 'The smallest standard price movement — 0.0001 for most pairs', 'A trading strategy', 'The broker\'s commission'], ans: 1, explain: 'Pip = percentage in point. 0.0001 for most pairs (4th decimal place). How forex profit/loss is measured.' },
  { id: 'dq-47', q: 'Risk:Reward of 1:3 means...', opts: ['Risk $3 to make $1', 'Risk $1 to make $3', 'Equal risk and reward times 3', 'Triple your position size'], ans: 1, explain: '1:3 = risk $1 to make $3. At this ratio you only need to be right 25% of the time to break even.' },
  { id: 'dq-48', q: 'The COT (Commitment of Traders) report shows...', opts: ['Daily price history', 'Positioning of large commercial and speculative futures traders', 'Option expiry dates', 'Central bank rates'], ans: 1, explain: 'COT reveals what smart money is doing in futures markets. Commercial hedger extremes signal potential reversals.' },
  { id: 'dq-49', q: 'What is "contango" in futures markets?', opts: ['A type of trend', 'When futures price is higher than spot price', 'When spot price is higher than futures', 'A bearish signal always'], ans: 1, explain: 'Contango = futures > spot. Common in gold. The further the expiry, the higher the futures price typically.' },
  { id: 'dq-50', q: 'A trader with 40% win rate and 1:3 R:R is...', opts: ['Losing money — win rate too low', 'Profitable — R:R more than compensates for losses', 'Breaking even', 'Too risky to assess'], ans: 1, explain: '40% × 3 = 1.2 profit units per trade average vs 0.6 loss units. Very profitable edge despite losing majority of trades.' },
  { id: 'dq-51', q: 'What is "drawdown" in trading?', opts: ['Withdrawing money from your account', 'Peak-to-trough decline in account value', 'A type of chart pattern', 'The broker\'s fee'], ans: 1, explain: 'Drawdown = how far your account has fallen from its peak. All traders experience it. Managing it is the skill.' },
  { id: 'dq-52', q: 'Central banks raise interest rates to...', opts: ['Stimulate economic growth', 'Combat inflation by making borrowing more expensive', 'Weaken their currency', 'Increase money supply'], ans: 1, explain: 'Higher rates = more expensive credit = less spending = lower inflation. The primary anti-inflation tool.' },
  { id: 'dq-53', q: 'A "micro lot" in forex equals...', opts: ['100,000 units', '10,000 units', '1,000 units', '100 units'], ans: 2, explain: 'Micro lot = 1,000 units of the base currency. Each pip = ~$0.10. Perfect for risk management when starting out.' },
  { id: 'dq-54', q: 'What is "backwardation" in futures?', opts: ['A bearish trend pattern', 'When spot price is higher than futures price', 'When futures are more expensive than spot', 'A type of rollover'], ans: 1, explain: 'Backwardation = spot > futures. Less common than contango. Often signals near-term demand or supply shortage.' },
  { id: 'dq-55', q: 'Flow state in trading means...', opts: ['Making maximum trades', 'Being fully present and executing rules automatically — optimal performance state', 'Ignoring analysis', 'Trading on autopilot blindly'], ans: 1, explain: 'Flow = optimal performance. Present, automatic, unforced. Your training executes without emotional interference.' },
  { id: 'dq-56', q: 'The Fear & Greed Index at extreme fear (0-20) historically suggests...', opts: ['Sell everything — crash incoming', 'Potential buying opportunity — others are panic selling', 'Market is normal', 'Only relevant for crypto'], ans: 1, explain: 'Extreme fear = capitulation and panic. Historically precedes recoveries. Buy when others are fearful.' },
  { id: 'dq-57', q: 'What is "Theta" in options trading?', opts: ['The strike price sensitivity', 'Daily time decay — option loses value each day', 'Price sensitivity to volatility', 'Interest rate sensitivity'], ans: 1, explain: 'Theta = time decay. Options buyers lose value every day. Options sellers collect this decay. Time is the seller\'s ally.' },
  { id: 'dq-58', q: 'A symmetrical triangle on a chart signals...', opts: ['Always buy', 'Always sell', 'Neutral — wait for the breakout direction', 'Ignore it completely'], ans: 2, explain: 'Symmetrical triangle = price coiling with no clear bias. Wait for the breakout to declare direction, then trade it.' },
  { id: 'dq-59', q: 'What percentage of retail forex traders lose money?', opts: ['Around 20%', 'Around 50%', 'Around 70-80%', 'Around 10%'], ans: 2, explain: '70-80% of retail traders lose money long-term. The edge goes to those with discipline, risk management, and process.' },
  { id: 'dq-60', q: 'The most important factor in long-term trading success is...', opts: ['The best strategy', 'Discipline and consistent risk management over many trades', 'Starting capital size', 'Market knowledge alone'], ans: 1, explain: 'Discipline + risk management applied consistently over time beats the best strategy executed inconsistently every time.' },
];

const ACHIEVEMENTS = [
  { id: 'first_lesson', icon: '🕯️', title: 'First Flame', desc: 'Complete your first lesson' },
  { id: 'perfect_score', icon: '🎯', title: 'Sharp Mind', desc: 'Get a perfect score on a quiz' },
  { id: 'streak_3', icon: '🔥', title: 'On Fire', desc: '3 day streak' },
  { id: 'streak_7', icon: '⚡', title: 'Week Warrior', desc: '7 day streak' },
  { id: 'streak_30', icon: '💎', title: 'Diamond Hands', desc: '30 day streak' },
  { id: 'course_complete', icon: '📚', title: 'Course Crusher', desc: 'Complete a full course' },
  { id: 'xp_100', icon: '💰', title: 'Century Club', desc: 'Reach 100 XP' },
  { id: 'xp_500', icon: '🚀', title: 'High Roller', desc: 'Reach 500 XP' },
  { id: 'xp_1000', icon: '👑', title: 'XP King', desc: 'Reach 1000 XP' },
  { id: 'xp_2000', icon: '🌟', title: 'Legend', desc: 'Reach 2000 XP' },
  { id: 'gold_complete', icon: '🥇', title: 'Gold Digger', desc: 'Complete the Gold course' },
  { id: 'psych_complete', icon: '🧠', title: 'Mind Master', desc: 'Complete the Psychology course' },
  { id: 'first_journal', icon: '📔', title: 'First Entry', desc: 'Log your first trade in the journal' },
  { id: 'journal_10', icon: '📊', title: 'Journalling Pro', desc: 'Log 10 trades in the journal' },
  { id: 'journal_50', icon: '📈', title: 'Trade Historian', desc: 'Log 50 trades in the journal' },
  { id: 'premium', icon: '⭐', title: 'TradeBud Pro', desc: 'Upgraded to TradeBud Pro' },
  { id: 'challenge_7', icon: '📅', title: 'Daily Grinder', desc: '7 day challenge streak' },
  { id: 'challenge_30', icon: '🗓️', title: 'Month Warrior', desc: '30 day challenge streak' },
  { id: 'streak_freeze', icon: '🛡️', title: 'Frozen in Time', desc: 'Use a streak freeze' },
  { id: 'first_friend', icon: '🤝', title: 'Social Trader', desc: 'Add your first friend' },
  { id: 'friends_5', icon: '👥', title: 'Trading Crew', desc: 'Have 5 friends on TradeBud' },
  { id: 'all_free_courses', icon: '🎓', title: 'Graduate', desc: 'Complete all free courses' },
];

const COURSES = [
  {
    id: 'day-trading', title: 'Day Trading Basics', icon: '⚡', color: '#1CB0F6',
    desc: 'Master intraday strategies', premium: false,
    lessons: [
      { id: 'dt-1', title: 'What Is Day Trading?', xp: 20, slides: [{ buddy: '😄', text: 'Day trading means opening and closing trades within the same day — you never hold overnight!', detail: 'Day traders profit from small price moves by trading frequently throughout the session.' }, { buddy: '😊', text: 'For gold (XAU/USD) the best action happens during London & New York overlap.', detail: 'Roughly 12:00–17:00 UTC — that\'s when volume spikes and setups form cleanly.' }, { buddy: '😉', text: 'Day traders use short timeframes: M1, M5, M15 are the bread and butter.', detail: 'Higher timeframes give you bias. Lower timeframes give you entry timing.' }], quiz: [{ q: 'A day trader holds a trade overnight. Is this correct?', opts: ['Yes, smart move', 'No — close before session ends', 'Only if profitable', 'Only Fridays'], ans: 1, explain: 'Holding overnight breaks the core rule of day trading and exposes you to gap risk.' }, { q: 'Which timeframes do day traders primarily use?', opts: ['W1, MN', 'H4, D1', 'M1, M5, M15', 'Yearly charts'], ans: 2, explain: 'Short timeframes like M1–M15 allow day traders to spot fast intraday setups.' }, { q: 'Best liquidity window for XAU/USD?', opts: ['Sydney open', 'Tokyo only', 'London–New York overlap', 'Sunday midnight'], ans: 2, explain: 'The London–New York overlap creates the highest volume and cleanest moves on gold.' }] },
      { id: 'dt-2', title: 'Risk Management 101', xp: 25, slides: [{ buddy: '🤔', text: 'Risk per trade should never exceed 1–2% of your account. This keeps you alive after losing streaks.', detail: 'A $10,000 account → max $100–$200 risk per trade.' }, { buddy: '😊', text: 'Your Risk:Reward ratio (R:R) should be at least 1:2. Risk $50 to make $100 minimum.', detail: 'With 1:2 R:R you can be right only 40% of the time and still be profitable.' }, { buddy: '😉', text: 'Stop losses are your seatbelt. Never trade without one. Place it beyond a real structure level.', detail: 'On gold, stops need breathing room — XAU/USD stop-hunts aggressively on short timeframes.' }], quiz: [{ q: '$5,000 account. Max risk at 1% per trade?', opts: ['$500', '$50', '$5', '$5,000'], ans: 1, explain: '$5,000 × 1% = $50. Protects you during multi-loss streaks.' }, { q: 'A 1:2 R:R trade means...', opts: ['Risk $2 make $1', 'Risk $1 make $2', 'Equal risk and reward', 'Risk is doubled'], ans: 1, explain: '1:2 means for every $1 risked you target $2 profit. Minimum recommended ratio.' }, { q: 'Where should your stop loss go?', opts: ['Randomly 10 pips away', 'Beyond a strong structure level', 'Right at entry candle low', 'No stop needed'], ans: 1, explain: 'Stops go at logical structure levels — swing highs/lows — with room to breathe.' }] },
      { id: 'dt-3', title: 'Entry Timing', xp: 30, slides: [{ buddy: '🤔', text: 'Wait for candle close before entering. Mid-candle entries are a trap — the candle can flip on you.', detail: 'A bullish M5 candle can turn bearish before it closes. Patience is your edge.' }, { buddy: '😄', text: 'The MA9 is a powerful momentum filter. Price above MA9 = bullish bias. Below = bearish bias.', detail: 'Use the MA9 on M5 or M15 to confirm you\'re trading WITH momentum, not against it.' }, { buddy: '😉', text: 'Don\'t chase. If you missed the entry, let the trade go. Another setup WILL come.', detail: 'Chasing trades leads to bad risk placement and emotional decisions.' }], quiz: [{ q: 'Why wait for a candle to CLOSE before entering?', opts: ['To get a worse price', 'Mid-candle direction can still reverse', 'Entries don\'t matter', 'Candle close never needed'], ans: 1, explain: 'A candle hasn\'t confirmed direction until it closes. Mid-candle entries are guesses.' }, { q: 'Price is below MA9. This suggests...', opts: ['Strong bullish momentum', 'Bearish momentum — look short', 'MA9 is irrelevant', 'Always buy below MA9'], ans: 1, explain: 'Price below MA9 signals bearish momentum. Bias short until price reclaims MA9.' }, { q: 'You missed a clean entry. You should...', opts: ['Chase it immediately', 'Wait for next valid setup', 'Flip direction', 'Double lot size'], ans: 1, explain: 'Chasing is one of the most common mistakes. Missed trade = no trade.' }] },
      { id: 'dt-4', title: 'Reading Market Sessions', xp: 30, slides: [{ buddy: '🌟', text: 'Markets run in sessions: Sydney, Tokyo, London, New York. Each has different characteristics and volatility.', detail: 'Understanding which session you\'re in helps you predict behavior and set realistic expectations.' }, { buddy: '🤔', text: 'London session (8am–5pm GMT) is the most volatile. This is when institutional money moves and big trends start.', detail: 'The first hour of London open is often the most explosive — gaps get filled, fake moves happen.' }, { buddy: '😉', text: 'New York session overlaps with London from 1pm–5pm GMT. This double liquidity = biggest moves of the day.', detail: 'Most of your best setups will form during this overlap window. Focus your attention here.' }], quiz: [{ q: 'Which session is the most volatile?', opts: ['Sydney', 'Tokyo', 'London', 'All the same'], ans: 2, explain: 'London session has the most institutional participation, making it the most volatile.' }, { q: 'When does the London-NY overlap occur?', opts: ['8am-12pm GMT', '1pm-5pm GMT', '6pm-10pm GMT', 'Midnight-4am GMT'], ans: 1, explain: 'London and New York overlap from roughly 1pm-5pm GMT, creating the highest daily liquidity.' }, { q: 'The first hour of London open is important because...', opts: ['It\'s the quietest time', 'Gaps get filled and fake moves set up real trades', 'Only amateurs trade then', 'Volume is lowest'], ans: 1, explain: 'London open creates sharp moves as institutional orders hit — often trapping late traders.' }] },
    ],
  },
  {
    id: 'candlesticks', title: 'Candlestick Patterns', icon: '🕯️', color: '#CE82FF',
    desc: 'Read price action like a pro', premium: false,
    lessons: [
      { id: 'cs-1', title: 'Reading a Candle', xp: 15, slides: [{ buddy: '🌟', text: 'Every candle has 4 values: Open, High, Low, Close (OHLC). The body shows open→close. Wicks show extremes.', detail: 'A long wick means price was rejected from that level — strong message from the market.' }, { buddy: '😊', text: 'Green/Bullish candle: Close is higher than Open. Bulls won that candle.', detail: 'The bigger the body, the stronger the momentum in that direction.' }, { buddy: '🤔', text: 'Red/Bearish candle: Close is lower than Open. Bears won that candle.', detail: 'A bearish candle with a long upper wick = strong rejection of higher prices.' }], quiz: [{ q: "A candle's body represents...", opts: ['High to Low range', 'Open to Close range', 'Only the close price', 'Volume traded'], ans: 1, explain: 'The body = Open to Close. Wicks extend to the High and Low.' }, { q: 'A long upper wick signals...', opts: ['Strong bullish momentum', 'Price rejected from higher levels', 'Always a buy signal', 'Nothing important'], ans: 1, explain: 'Long upper wicks = bears pushed price back down. Rejection signal.' }, { q: 'Which candle closed higher than it opened?', opts: ['Bearish candle', 'Doji', 'Bullish candle', 'Inside bar'], ans: 2, explain: 'A bullish/green candle always closes higher than its open — bulls in control.' }] },
      { id: 'cs-2', title: 'Reversal Patterns', xp: 25, slides: [{ buddy: '🌟', text: 'The Hammer has a small body and long lower wick. After a downtrend → bullish reversal signal.', detail: 'Price dipped low, bulls rejected it and pushed back up. Power candle.' }, { buddy: '🤔', text: 'The Shooting Star: small body, long upper wick, after uptrend → bearish reversal.', detail: 'Price spiked high, bears slapped it back down. Look to go short after confirmation.' }, { buddy: '😉', text: 'Engulfing patterns: a large candle that fully engulfs the previous candle = strong momentum shift.', detail: 'Bullish engulfing after downtrend = powerful buy signal.' }], quiz: [{ q: 'A Hammer at bottom of downtrend suggests...', opts: ['Continue shorting', 'Possible bullish reversal', 'Do nothing', 'Trend speeding up'], ans: 1, explain: 'Hammers signal bulls stepping in. At support = high-probability long setup.' }, { q: 'Shooting Star after a rally means...', opts: ['Buy immediately', 'Look for bearish confirmation', 'Ignore it', 'Add to your long'], ans: 1, explain: 'Shooting Stars signal bearish rejection. Wait for next candle to confirm.' }, { q: 'Bullish Engulfing means...', opts: ['Small green candle', 'Large green candle covers previous red', 'Price going down', 'Volume dropped'], ans: 1, explain: 'Bullish engulfing = bulls overwhelmed bears completely. Strong momentum shift.' }] },
      { id: 'cs-3', title: 'Doji & Indecision', xp: 20, slides: [{ buddy: '🤔', text: 'A Doji has nearly equal open and close — tiny body with wicks both sides. It means indecision.', detail: 'Neither bulls nor bears won that candle. After a trend, it\'s a warning the move may be ending.' }, { buddy: '😊', text: 'A Dragonfly Doji has a long lower wick and no upper wick — bullish signal at support.', detail: 'Bulls absorbed all selling pressure and finished near the open. Strong reversal signal.' }, { buddy: '😉', text: 'Context is everything. A Doji at a key level after a trend = gold. In a range = noise.', detail: 'Always ask: where is this forming? Key S/R levels, MA9 zones, session highs/lows = high value.' }], quiz: [{ q: 'A Doji candle means...', opts: ['Strong bullish move', 'Strong bearish move', 'Market indecision', 'Volume spike'], ans: 2, explain: 'Doji = open ≈ close. No clear winner. After a strong trend, this is a warning signal.' }, { q: 'A Dragonfly Doji at support signals...', opts: ['Bearish continuation', 'Indecision only', 'Potential bullish reversal', 'Ignore always'], ans: 2, explain: 'Dragonfly Doji = long lower wick with close near open. At support = bulls defended hard.' }, { q: 'Where does a Doji carry MOST meaning?', opts: ['Middle of a range', 'At key S/R level after a trend', 'Weekly chart only', 'Low volume days'], ans: 1, explain: 'Context is king. Doji at a key level after a clear trend = high-probability reversal signal.' }] },
      { id: 'cs-4', title: 'Inside Bars & Pin Bars', xp: 30, slides: [{ buddy: '🌟', text: 'An Inside Bar is a candle whose high and low are completely inside the previous candle. It signals consolidation — a big move is coming.', detail: 'The market is coiling like a spring. A breakout of the inside bar = the trigger for the next move.' }, { buddy: '🤔', text: 'A Pin Bar (pinocchio bar) has a very long wick and tiny body. The wick is a lie — price got rejected hard.', detail: 'Pin bars at key levels are some of the most reliable reversal signals in price action trading.' }, { buddy: '😉', text: 'The best pin bars form at major support/resistance with the wick pointing AWAY from the level.', detail: 'Bullish pin at support = long wick pointing down. Bearish pin at resistance = long wick pointing up.' }], quiz: [{ q: 'An inside bar signals...', opts: ['Strong momentum', 'Consolidation — a big move is coming', 'Always sell', 'Volume spike'], ans: 1, explain: 'Inside bars = the market coiling. A breakout of the mother bar range signals the next direction.' }, { q: 'A Pin Bar\'s long wick represents...', opts: ['Strong trend continuation', 'A rejection of that price level', 'Low volume', 'Nothing important'], ans: 1, explain: 'The long wick = price moved there but got rejected hard. Bulls or bears won that battle decisively.' }, { q: 'Best pin bars form at...', opts: ['Random places on the chart', 'Major support/resistance levels', 'Only on the daily chart', 'During news events'], ans: 1, explain: 'Pin bars at key levels give you confluence — the level AND the candle signal agree.' }] },
    ],
  },
  {
    id: 'gold', title: 'Gold (XAU/USD)', icon: '🥇', color: '#FFD900',
    desc: 'Your real edge — trade gold like a pro', premium: false,
    lessons: [
      { id: 'gold-1', title: 'Why Gold Moves', xp: 20, slides: [{ buddy: '🌟', text: 'Gold is a safe haven asset. When fear spikes in markets, money flows INTO gold — price goes up.', detail: 'War, inflation fears, banking crises — all drive gold higher as investors seek safety.' }, { buddy: '🤔', text: 'Gold and the US Dollar move in OPPOSITE directions most of the time.', detail: 'Strong dollar = cheaper gold. Weak dollar = more expensive gold. Watch DXY as a bias filter.' }, { buddy: '😉', text: 'Gold is highly sensitive to US economic data — NFP, CPI, Fed rate decisions move gold massively.', detail: 'Always check the economic calendar before trading. News = unpredictable spikes.' }], quiz: [{ q: 'When fear spikes in markets, gold usually...', opts: ['Drops sharply', 'Goes up — safe haven buying', 'Does nothing', 'Follows stocks exactly'], ans: 1, explain: 'Gold is a safe haven. Fear = money flows in = price rises.' }, { q: 'DXY goes up. Gold will likely...', opts: ['Also go up', 'Go down — inverse relationship', 'Stay flat', 'Double in price'], ans: 1, explain: 'Gold and USD are inversely correlated. Strong dollar = weaker gold.' }, { q: 'Before trading gold you should always...', opts: ['Ignore the news', 'Check the economic calendar', 'Only trade Mondays', 'Use W1 only'], ans: 1, explain: 'News events cause massive gold spikes. Always check the calendar before entering.' }] },
      { id: 'gold-2', title: 'Stop Hunts on Gold', xp: 30, slides: [{ buddy: '😤', text: 'Gold stop hunts are REAL. Price will spike below a key low, trigger stops, then reverse hard.', detail: 'This is one of the most frustrating parts of trading XAU/USD on short timeframes.' }, { buddy: '🤔', text: 'To survive stop hunts: give your stop loss MORE room than you think you need on gold.', detail: 'What looks like a $5 move on gold can be a $15 spike. Size your position accordingly.' }, { buddy: '😉', text: 'Wait for the stop hunt to complete — the spike + reversal IS the setup. Enter after the reversal candle closes.', detail: 'The best gold entries often come right after a stop hunt. Patience pays here.' }], quiz: [{ q: 'A stop hunt on gold means...', opts: ['Price moves smoothly', 'Price spikes past key level then reverses', 'Volume disappears', 'Trend continuing'], ans: 1, explain: 'Stop hunts = spikes past obvious levels to clear stops before the real move.' }, { q: 'How should you adjust stops on gold?', opts: ['Tighter — gold is predictable', 'More room — gold stop-hunts hard', 'No stops on gold', 'Same as any pair'], ans: 1, explain: 'Gold needs wider stops due to its aggressive stop-hunting nature.' }, { q: 'Best entry after a stop hunt is...', opts: ['Right when spike happens', 'After reversal candle closes', 'Before the spike', 'Never trade after stop hunts'], ans: 1, explain: 'Wait for the reversal candle to CLOSE. That confirms the stop hunt is done.' }] },
      { id: 'gold-3', title: 'The Patience Problem', xp: 25, slides: [{ buddy: '😤', text: 'The biggest mistake new gold traders make is impatience — entering too early before the setup confirms.', detail: 'You see price moving, you feel like you\'re missing out, you jump in. That\'s FOMO and it kills accounts.' }, { buddy: '🤔', text: 'You also need a strategy that fits YOUR personality. A scalper\'s system won\'t work for someone who can\'t watch charts all day.', detail: 'If you\'re in school or work, maybe M15/H1 setups suit you better than M1 scalping. Know yourself.' }, { buddy: '😉', text: 'The traders who last are boring. Same routine, same rules, same risk. Boring = consistent = profitable.', detail: 'Write your rules down. Before every trade ask: does this meet ALL my criteria? If not — no trade.' }], quiz: [{ q: 'You see a gold setup forming but not confirmed yet. You should...', opts: ['Jump in early for better price', 'Wait for full confirmation', 'Ask someone else', 'Double lot size'], ans: 1, explain: 'Early entries = unconfirmed setups = gambling. Wait for confirmation every single time.' }, { q: 'Why does your strategy need to fit YOUR personality?', opts: ['It doesn\'t matter', 'Because you won\'t follow a strategy that doesn\'t suit your lifestyle', 'Personality has nothing to do with trading', 'Only pros need a strategy'], ans: 1, explain: 'A scalping strategy is useless if you can\'t watch charts all day. Your strategy must fit your life.' }, { q: 'Consistent profitable traders are usually...', opts: ['Exciting and spontaneous', 'Always trying new strategies', 'Boring — same rules every day', 'Trading on gut feeling'], ans: 2, explain: 'Boring = disciplined = consistent. The best traders follow the same rules every day.' }] },
      { id: 'gold-4', title: 'Gold\'s Unpredictability', xp: 30, slides: [{ buddy: '😤', text: 'Gold can move $20–$30 in seconds on news releases. CPI, NFP, Fed speeches — these create chaos.', detail: 'Even a perfect setup can get destroyed by a surprise news release. This is just the reality of trading gold.' }, { buddy: '🤔', text: 'False breakouts are extremely common on gold. Price breaks a level, sucks traders in, then slams back.', detail: 'This is why waiting for a CANDLE CLOSE beyond the level matters so much — wicks lie, closes don\'t.' }, { buddy: '😊', text: 'The solution isn\'t to predict gold perfectly — it\'s to manage risk so no single move destroys your account.', detail: 'Max 1-2% risk per trade. Stop loss always in place. Then unpredictability is just another day.' }], quiz: [{ q: 'A major news event is in 5 minutes. You should...', opts: ['Enter a big trade', 'Wait until after news settles', 'Triple position size', 'Ignore news'], ans: 1, explain: 'News creates unpredictable chaos. Wait for the dust to settle and a clean setup to form.' }, { q: 'Price breaks above key resistance. You should...', opts: ['Buy immediately', 'Wait for candle CLOSE above level', 'Short immediately', 'The break doesn\'t matter'], ans: 1, explain: 'False breakouts are extremely common on gold. Always wait for a candle close.' }, { q: 'Best protection against gold\'s unpredictability is...', opts: ['Predicting every move', 'Strict risk management — 1-2% max', 'Trading bigger to recover fast', 'Only trading slow hours'], ans: 1, explain: 'You can\'t predict gold perfectly. But with proper risk management no single move can hurt you badly.' }] },
      { id: 'gold-5', title: 'HTF + LTF Confluence', xp: 35, slides: [{ buddy: '🌟', text: 'Top-down analysis: start on Higher Timeframe (H4/D1) for bias, drop to Lower Timeframe (M5/M15) for entry.', detail: 'The HTF tells you WHERE price is likely going. The LTF tells you WHEN to get in.' }, { buddy: '🤔', text: 'Confluence means multiple things lining up. HTF support + LTF bullish pattern + MA9 above = high probability long.', detail: 'The more things that agree, the stronger the setup. One signal alone is weak. Three together is powerful.' }, { buddy: '😉', text: 'Example: D1 at major support. H4 bullish engulfing. M15 reclaims MA9. THAT is a confluence entry.', detail: 'Each timeframe confirms the same story. You\'re not guessing — you\'re trading with evidence behind you.' }], quiz: [{ q: 'Purpose of Higher Timeframe in top-down analysis?', opts: ['Find exact entries', 'Get overall bias and direction', 'Set stop loss', 'HTF is not useful'], ans: 1, explain: 'HTF gives you the big picture bias — are we bullish or bearish? Then LTF for entries.' }, { q: 'What does confluence mean in trading?', opts: ['Trading one signal at a time', 'Multiple signals agreeing at same level', 'Following someone else\'s trades', 'Trading against the trend'], ans: 1, explain: 'Confluence = multiple factors lining up. HTF level + LTF pattern + momentum = high probability.' }, { q: 'D1 support + H4 bullish engulfing + M15 MA9 reclaim. This is...', opts: ['Too many signals', 'High confluence entry — all timeframes agree', 'Only valid Mondays', 'A sell signal'], ans: 1, explain: 'All three timeframes telling the same story = high probability. This is how strong setups look.' }] },
    ],
  },
  {
    id: 'psychology', title: 'Trading Psychology', icon: '🧠', color: '#CE82FF',
    desc: 'The real reason traders fail — and how to fix it', premium: false,
    lessons: [
      { id: 'psych-1', title: 'Revenge Trading', xp: 25, slides: [{ buddy: '😤', text: 'Revenge trading is when you lose a trade and immediately jump back in to "get your money back." It almost always makes things worse.', detail: 'You\'re no longer trading a setup. You\'re trading your emotions. The market doesn\'t care about your loss.' }, { buddy: '🤔', text: 'The cycle goes: loss → anger → impulsive entry → bigger loss → more anger. It spirals fast.', detail: 'One bad trade becomes two, then three. A manageable loss becomes a blown account. This is how funded accounts get failed.' }, { buddy: '😊', text: 'The fix is simple but hard: after a loss, step away. Close the platform. Go for a walk. Come back tomorrow.', detail: 'Your best trades come from a calm, clear mind. Your worst come from an emotional one. Protect your mental state like your capital.' }], quiz: [{ q: 'Revenge trading means...', opts: ['Waiting patiently for the next setup', 'Jumping back in after a loss to recover money', 'Taking a break after losing', 'Reducing your lot size'], ans: 1, explain: 'Revenge trading = emotional, impulsive entries after a loss. One of the fastest ways to blow an account.' }, { q: 'After a losing trade you should...', opts: ['Immediately open a bigger trade', 'Switch pairs to find a winner', 'Step away and come back with a clear head', 'Double your lot size'], ans: 2, explain: 'Walking away after a loss stops the revenge cycle before it starts. It\'s a discipline superpower.' }, { q: 'Your best trades come from...', opts: ['Anger and urgency', 'A calm, clear, rule-based mindset', 'Gut feeling after losses', 'Trading faster and more'], ans: 1, explain: 'Emotional state directly affects trade quality. Calm = disciplined = better decisions.' }] },
      { id: 'psych-2', title: 'Discipline Outside Trading', xp: 30, slides: [{ buddy: '🌟', text: 'Discipline in trading starts OUTSIDE of trading. How you eat, sleep, and exercise directly affects your decision-making at the charts.', detail: 'A tired, poorly-fed trader makes emotional decisions. A rested, healthy trader follows rules. It\'s that simple.' }, { buddy: '🤔', text: 'If you\'re working on cutting bad habits — that discipline transfers. The same muscle you use to say no to junk food is the one you use to say no to a bad trade.', detail: 'Discipline is a single resource. Build it anywhere and it shows up everywhere — including your trading.' }, { buddy: '😉', text: 'Build a pre-trading routine. Same time, same checks, same mindset. Treat it like a professional showing up to work.', detail: 'Check the calendar for news, review your rules, set your levels. Consistency before the market opens = consistency during.' }], quiz: [{ q: 'How does sleep and diet affect trading?', opts: ['No effect at all', 'Poor sleep and diet = worse decisions and more emotional trading', 'Only matters for investors', 'Makes you trade faster'], ans: 1, explain: 'Your brain needs rest and fuel to make good decisions. Neglect your body and your trading suffers.' }, { q: 'Building discipline in the gym or with diet...', opts: ['Is a waste of time for traders', 'Transfers to trading — it\'s the same mental muscle', 'Only helps physical health', 'Makes no difference'], ans: 1, explain: 'Discipline is discipline. Build it anywhere and it shows up in your trading. This is an underrated edge.' }, { q: 'A pre-trading routine helps because...', opts: ['It wastes time', 'It gets you into a consistent professional mindset before every session', 'You only need it Mondays', 'Routines are for beginners'], ans: 1, explain: 'Professional traders treat trading like a job. Same routine = same mindset = consistent execution.' }] },
      { id: 'psych-3', title: 'Follow Your Rules', xp: 35, slides: [{ buddy: '😤', text: 'The number one thing you\'d tell your day-1 self: follow your rules. Every single time. No exceptions.', detail: 'You already know what a good setup looks like. The problem is never knowledge — it\'s execution.' }, { buddy: '🤔', text: 'Write your trading rules down. Entry criteria, stop loss placement, R:R minimum, max trades per day. If a trade doesn\'t tick every box — it\'s not a trade.', detail: 'Vague rules = vague results. Specific rules give you something to hold yourself accountable to.' }, { buddy: '😊', text: 'After every session ask: did I follow my rules? Not "did I make money?" — that\'s out of your control. Rule-following is in your control.', detail: 'A losing trade that followed the rules is a good trade. A winning trade that broke the rules is a bad trade. Process over outcome.' }], quiz: [{ q: 'The main reason traders fail is usually...', opts: ['Not enough indicators', 'Lack of market knowledge', 'Not following their own rules consistently', 'Trading the wrong pairs'], ans: 2, explain: 'Most traders know what to do — they just don\'t do it consistently. Rule-following is the real edge.' }, { q: 'A trade that doesn\'t meet all your criteria should...', opts: ['Be taken if it feels right', 'Be skipped — no exceptions', 'Be taken with smaller lot', 'Be discussed first'], ans: 1, explain: 'If it doesn\'t tick every box it\'s a gamble not a setup. Protect your capital for real setups.' }, { q: 'After a session you should measure success by...', opts: ['How much money you made', 'Whether you followed your rules', 'How many trades you took', 'Your win rate only'], ans: 1, explain: 'Process over outcome. Following your rules consistently leads to results over time.' }] },
      { id: 'psych-4', title: 'FOMO & Chasing', xp: 25, slides: [{ buddy: '😤', text: 'FOMO — Fear Of Missing Out — makes you chase trades that have already moved. You enter late, stop gets hit, you miss the move anyway.', detail: 'The painful irony: FOMO entries almost always result in exactly what you feared — missing the move.' }, { buddy: '🤔', text: 'Every candle that closes is gone forever. But a new setup WILL come. The market opens again tomorrow.', detail: 'There are thousands of trading opportunities every week. Missing one is irrelevant in the long run.' }, { buddy: '😉', text: 'When you feel FOMO — pause. Ask: does this entry still meet my criteria? If the setup has passed, let it go.', detail: 'The traders who win long-term are okay with missing trades. Selectivity = profitability.' }], quiz: [{ q: 'FOMO in trading causes you to...', opts: ['Wait patiently for the right setup', 'Chase trades that have already moved', 'Reduce your position size', 'Check higher timeframes'], ans: 1, explain: 'FOMO = entering late out of fear of missing a move. Almost always leads to a bad entry and stop-out.' }, { q: 'You missed a great setup. You should...', opts: ['Chase it immediately', 'Be frustrated and revenge trade', 'Accept it and wait for the next one', 'Switch to a different pair'], ans: 2, explain: 'Missed trades are part of trading. The market always provides more opportunities. Stay patient.' }, { q: 'Traders who win long-term are...', opts: ['Always in a trade', 'Okay with missing setups — highly selective', 'Trading every move they see', 'Using the most indicators'], ans: 1, explain: 'Selectivity is an edge. Taking only the best setups and missing the rest is how professionals trade.' }] },
    ],
  },
  {
    id: 'technical-analysis', title: 'Technical Analysis', icon: '📊', color: '#26C281',
    desc: 'Read charts like a pro — the foundations of every strategy', premium: false,
    lessons: [
      { id: 'ta-1', title: 'Support & Resistance', xp: 25, slides: [{ buddy: '🌟', text: 'Support is a price level where buyers step in and stop price falling further. Resistance is where sellers step in and stop price rising.', detail: 'Think of support as a floor and resistance as a ceiling. Price bounces between them until it breaks out.' }, { buddy: '🤔', text: 'The more times a level is tested without breaking, the stronger it becomes. 3+ touches = a very significant level.', detail: 'Each time price bounces from a level, more traders notice it. This self-fulfilling nature makes the level stronger.' }, { buddy: '😉', text: 'When support breaks, it becomes resistance — and when resistance breaks, it becomes support. This is called a role reversal.', detail: 'This is one of the most powerful concepts in TA. Old highs become new support. Old lows become new resistance.' }], quiz: [{ q: 'Support is a price level where...', opts: ['Sellers dominate', 'Buyers step in and prevent further falls', 'Volume disappears', 'Price always bounces perfectly'], ans: 1, explain: 'Support = demand zone. Buyers are willing to buy here, creating a floor for price.' }, { q: 'A resistance level tested 4 times without breaking is...', opts: ['Weak and about to break', 'Stronger than one tested once', 'Irrelevant', 'Only valid on D1'], ans: 1, explain: 'Multiple tests = more traders watching that level. The more it holds, the more significant it becomes.' }, { q: 'When resistance breaks and price pulls back, that old resistance becomes...', opts: ['Still resistance', 'Support — role reversal', 'Irrelevant', 'A new high'], ans: 1, explain: 'Role reversal = one of TA\'s most reliable concepts. Broken resistance = new support. Broken support = new resistance.' }] },
      { id: 'ta-2', title: 'Trendlines & Channels', xp: 25, slides: [{ buddy: '🌟', text: 'A trendline connects two or more swing lows in an uptrend (or swing highs in a downtrend) to show the direction and angle of the move.', detail: 'The trendline acts as dynamic support in an uptrend. Price bouncing off it = trend continuation signal.' }, { buddy: '🤔', text: 'A channel adds a parallel line above the trendline. Price tends to oscillate between the two lines — buy the bottom, sell the top.', detail: 'Channels give you two entry zones: buy at the lower trendline, take profit at the upper. Clean and simple.' }, { buddy: '😉', text: 'The steeper the trendline, the less sustainable it is. Very steep trends break hard and fast. Shallow, gradual trends last longer.', detail: 'A 45-degree trend is considered healthy. Anything steeper is likely driven by momentum that will exhaust.' }], quiz: [{ q: 'In an uptrend, a trendline connects...', opts: ['Swing highs', 'Swing lows', 'Random price points', 'Only closing prices'], ans: 1, explain: 'Uptrend trendline = connects swing lows. Acts as dynamic support — price should bounce off it.' }, { q: 'A price channel gives traders...', opts: ['Only one entry level', 'Two levels — buy the bottom, sell the top', 'Exact price targets', 'Guaranteed profits'], ans: 1, explain: 'Channels create two trading zones. Buy near the lower line, target the upper line for profits.' }, { q: 'A very steep trendline suggests...', opts: ['Very sustainable trend', 'The trend is likely to last for years', 'Unsustainable momentum — likely to break hard', 'Strong institutional buying only'], ans: 2, explain: 'Steep = momentum-driven and exhausting fast. Gradual trends outlast steep ones every time.' }] },
      { id: 'ta-3', title: 'Chart Patterns', xp: 30, slides: [{ buddy: '🌟', text: 'Head and Shoulders: left shoulder, higher head, right shoulder at similar level to left. This pattern signals a trend reversal from bullish to bearish.', detail: 'The neckline connects the two lows between the shoulders. A break below the neckline = confirmed bearish reversal.' }, { buddy: '🤔', text: 'Double Top = two peaks at the same level. Double Bottom = two troughs at the same level. Both signal reversals after a sustained move.', detail: 'Double top after uptrend = bearish reversal. Double bottom after downtrend = bullish reversal. Classic and reliable.' }, { buddy: '😉', text: 'Triangles (ascending, descending, symmetrical) are continuation patterns. Price coils tighter until it breaks out — usually in the direction of the prior trend.', detail: 'Ascending triangle = bullish bias. Descending = bearish bias. Symmetrical = wait for the breakout to decide direction.' }], quiz: [{ q: 'A Head and Shoulders pattern signals...', opts: ['Bullish continuation', 'Bearish reversal — trend changing from up to down', 'Sideways movement', 'Volume spike only'], ans: 1, explain: 'H&S = classic reversal pattern. Break of the neckline confirms the bearish reversal is underway.' }, { q: 'A Double Bottom after a downtrend signals...', opts: ['Bearish continuation', 'Potential bullish reversal', 'No change in trend', 'Only trade on D1'], ans: 1, explain: 'Double Bottom = two tests of the same low, both rejected. Bulls defended that level twice = reversal signal.' }, { q: 'A symmetrical triangle suggests...', opts: ['Always buy', 'Always sell', 'Wait for breakout direction before deciding', 'Ignore — too common'], ans: 2, explain: 'Symmetrical triangles are neutral until the break. Wait for price to break one side with momentum, then trade that direction.' }] },
      { id: 'ta-4', title: 'Moving Averages', xp: 25, slides: [{ buddy: '🌟', text: 'A moving average (MA) smooths out price data to show the underlying trend direction. The MA9 shows 9 periods of average price.', detail: 'Short MAs (9, 20) react quickly to price. Long MAs (50, 200) are slower but more significant levels.' }, { buddy: '🤔', text: 'Price above the MA = bullish bias. Price below = bearish bias. This simple filter alone eliminates a lot of bad trades.', detail: 'The MA acts as dynamic support in uptrends and dynamic resistance in downtrends. Trade with the MA, not against it.' }, { buddy: '😉', text: 'Moving average crossovers: when the fast MA crosses above the slow MA = bullish signal. When it crosses below = bearish signal.', detail: 'The 9/21 crossover or the 50/200 crossover (Golden Cross / Death Cross) are widely watched by institutional traders.' }], quiz: [{ q: 'Price is trading above the MA50. The bias is...', opts: ['Bearish — look for shorts', 'Bullish — look for longs', 'Neutral always', 'Irrelevant to trading'], ans: 1, explain: 'Price above MA = bullish bias. The MA acts as dynamic support — look for bounces off it for longs.' }, { q: 'A fast MA crossing ABOVE a slow MA signals...', opts: ['Bearish momentum', 'Bullish momentum shift', 'No change', 'Only valid on weekly charts'], ans: 1, explain: 'Fast MA above slow MA = bullish crossover. Short-term momentum has overtaken longer-term momentum.' }, { q: 'The MA9 vs MA200 — which reacts faster to price changes?', opts: ['MA200', 'MA9', 'They react the same', 'Neither reacts to price'], ans: 1, explain: 'MA9 only averages 9 periods so it tracks price closely. MA200 is slow and shows the long-term trend.' }] },
      { id: 'ta-5', title: 'Market Structure', xp: 30, slides: [{ buddy: '🌟', text: 'Market structure is the big picture view of how price is moving — is it making higher highs and higher lows (uptrend), or lower highs and lower lows (downtrend)?', detail: 'Reading structure correctly tells you what the market is doing before you look at any indicator. Structure is everything.' }, { buddy: '🤔', text: 'A Break of Structure (BOS) is when price breaks a previous swing high in an uptrend or swing low in a downtrend — confirming continuation.', detail: 'BOS = the trend is intact and continuing. Each new higher high in an uptrend is a BOS to the bullish side.' }, { buddy: '😉', text: 'A Change of Character (CHoCH) is when structure shifts — an uptrend makes a lower low for the first time. This warns the trend may be reversing.', detail: 'CHoCH doesn\'t guarantee reversal but it\'s the first warning sign. Combine with S/R and candlestick patterns for confirmation.' }], quiz: [{ q: 'An uptrend is defined by...', opts: ['Lower highs and lower lows', 'Higher highs and higher lows', 'Flat sideways movement', 'Random price movement'], ans: 1, explain: 'Uptrend = each swing high and swing low is higher than the previous. Simple but powerful.' }, { q: 'A Break of Structure (BOS) in an uptrend means...', opts: ['The trend is reversing', 'Price broke a previous swing high — trend continuing', 'Volume is dropping', 'Time to sell'], ans: 1, explain: 'BOS in uptrend = new higher high confirmed. The trend is intact and bulls are in control.' }, { q: 'A Change of Character (CHoCH) signals...', opts: ['Trend definitely reversing', 'First warning the trend may be changing — watch closely', 'Always enter immediately', 'Ignore it'], ans: 1, explain: 'CHoCH = first crack in the structure. It\'s a warning, not a guarantee. Wait for more confirmation before acting.' }] },
    ],
  },
  {
    id: 'forex-basics', title: 'Forex Basics', icon: '💱', color: '#1CB0F6',
    desc: 'Understand the global currency market from scratch', premium: false,
    lessons: [
      { id: 'fx-1', title: 'What Is Forex?', xp: 20, slides: [{ buddy: '🌟', text: 'Forex (Foreign Exchange) is the largest financial market in the world — over $7 trillion traded every single day.', detail: 'Unlike stocks, forex runs 24 hours a day, 5 days a week across global sessions. It never sleeps.' }, { buddy: '🤔', text: 'You\'re always trading one currency against another. EUR/USD means you\'re trading Euros against US Dollars.', detail: 'The first currency is the base, the second is the quote. If EUR/USD = 1.10, one Euro buys 1.10 USD.' }, { buddy: '😉', text: 'The most traded pairs are called majors: EUR/USD, GBP/USD, USD/JPY, USD/CHF. These have the most liquidity and tightest spreads.', detail: 'More liquidity = easier to enter and exit trades. Stick to majors when starting out.' }], quiz: [{ q: 'How much is traded in the forex market daily?', opts: ['$100 million', '$1 billion', '$7 trillion', '$100 trillion'], ans: 2, explain: 'Forex is the world\'s largest market at over $7 trillion daily. Dwarfs stocks and crypto combined.' }, { q: 'EUR/USD = 1.10 means...', opts: ['1 USD buys 1.10 EUR', '1 EUR buys 1.10 USD', 'EUR and USD are equal', 'The market is bearish'], ans: 1, explain: 'In EUR/USD, EUR is the base currency. 1.10 means one Euro purchases 1.10 US Dollars.' }, { q: 'Major forex pairs are best for beginners because...', opts: ['They move the most', 'They have the most liquidity and tightest spreads', 'They\'re easier to predict', 'They never lose value'], ans: 1, explain: 'High liquidity = tight spreads = lower costs. Majors are the cleanest pairs to trade.' }] },
      { id: 'fx-2', title: 'Pips, Lots & Leverage', xp: 25, slides: [{ buddy: '🌟', text: 'A pip is the smallest price movement in a forex pair. For EUR/USD, one pip = 0.0001. If price moves from 1.1000 to 1.1001, that\'s 1 pip.', detail: 'Pips are how forex traders measure profit and loss. A 50 pip move is significant. A 5 pip move is small.' }, { buddy: '🤔', text: 'A standard lot = 100,000 units of the base currency. A mini lot = 10,000 units. A micro lot = 1,000 units. Start small.', detail: 'Each pip on a standard lot of EUR/USD is worth ~$10. On a micro lot it\'s ~$0.10. Size matters.' }, { buddy: '😉', text: 'Leverage lets you control a large position with a small deposit. 1:100 leverage means $1,000 controls $100,000. Powerful but dangerous.', detail: 'Leverage amplifies both profits AND losses. A 1% move with 1:100 leverage = 100% of your deposit. Always use risk management.' }], quiz: [{ q: 'One pip in EUR/USD equals...', opts: ['0.01', '0.001', '0.0001', '0.00001'], ans: 2, explain: 'Most major pairs use 4 decimal places. One pip = 0.0001. Some brokers show 5 decimals (pipettes).' }, { q: 'A standard lot represents...', opts: ['1,000 units', '10,000 units', '100,000 units', '1,000,000 units'], ans: 2, explain: 'Standard lot = 100,000 units. Each pip = ~$10. Always know your lot size before entering.' }, { q: 'Leverage in forex means...', opts: ['Free money from the broker', 'Controlling a large position with a small deposit — amplifying gains AND losses', 'A type of trading fee', 'Extra margin added automatically'], ans: 1, explain: 'Leverage is a double-edged sword. It amplifies everything — profits and losses equally. Use it carefully.' }] },
      { id: 'fx-3', title: 'Currency Correlations', xp: 25, slides: [{ buddy: '🌟', text: 'Some currency pairs move together (positive correlation). Some move opposite (negative correlation). Understanding this prevents accidental over-exposure.', detail: 'EUR/USD and GBP/USD often move in the same direction. Trading both long is essentially doubling your EUR risk.' }, { buddy: '🤔', text: 'EUR/USD and USD/CHF have a strong NEGATIVE correlation. When EUR/USD goes up, USD/CHF usually goes down — because both involve USD.', detail: 'If you\'re long EUR/USD and long USD/CHF, you\'re partially hedging yourself without realising it.' }, { buddy: '😉', text: 'The USD is the world\'s reserve currency. It appears in most major pairs and is affected by US economic data, Fed decisions, and global risk sentiment.', detail: 'Understanding USD strength/weakness first simplifies everything else. A strong USD = bearish EUR/USD, bearish GBP/USD, bearish gold.' }], quiz: [{ q: 'EUR/USD and GBP/USD have a...', opts: ['Negative correlation — they move opposite', 'Positive correlation — they often move together', 'No relationship', 'Only weekly correlation'], ans: 1, explain: 'Both pairs involve USD. When USD weakens, both EUR and GBP typically strengthen against it.' }, { q: 'Trading EUR/USD long and USD/CHF long simultaneously...', opts: ['Doubles your profit potential', 'Creates hidden risk — you\'re effectively doubling USD exposure', 'Is always recommended', 'Has no effect'], ans: 1, explain: 'Correlation means related pairs amplify or hedge each other. Know your actual exposure before trading multiple pairs.' }, { q: 'The most important currency to understand is...', opts: ['EUR because Europe is large', 'GBP because London is the forex hub', 'USD because it\'s in most major pairs and drives global sentiment', 'JPY because of carry trades'], ans: 2, explain: 'USD is the world\'s reserve currency. It appears in ~90% of forex transactions. Understand USD first.' }] },
      { id: 'fx-4', title: 'Reading Forex News', xp: 30, slides: [{ buddy: '😤', text: 'Economic data releases move forex pairs dramatically. NFP (Non-Farm Payrolls), CPI, interest rate decisions — these create massive instant moves.', detail: 'NFP is released the first Friday of every month. It\'s one of the most volatile events in forex. Many traders avoid trading it entirely.' }, { buddy: '🤔', text: 'Interest rates are the biggest long-term driver of currency value. Higher rates = stronger currency (attracts foreign investment). Lower rates = weaker currency.', detail: 'Central banks (Fed, ECB, BOE) set rates. When the Fed raises rates, USD typically strengthens. Everything flows from this.' }, { buddy: '😉', text: 'Always check the economic calendar before trading. ForexFactory.com is the go-to resource. Red folder events = high impact. Avoid trading 15 minutes before and after.', detail: 'News creates unpredictable spikes that can stop you out even from correct trades. Protect yourself by being aware.' }], quiz: [{ q: 'NFP (Non-Farm Payrolls) is released...', opts: ['Every day at 9am', 'First Friday of every month', 'Every Monday', 'Only in January'], ans: 1, explain: 'NFP = first Friday of each month, 8:30am EST. One of the highest-impact forex events. Trade with extreme caution.' }, { q: 'Higher interest rates usually mean...', opts: ['Weaker currency — investors leave', 'Stronger currency — attracts foreign capital', 'No effect on currency', 'Faster inflation only'], ans: 1, explain: 'Higher rates = better returns for investors. Foreign money flows in to take advantage = stronger currency.' }, { q: 'Best practice around high-impact news events?', opts: ['Always trade them for big profits', 'Avoid trading 15 mins before and after — protect your positions', 'Double your lot size', 'Only trade them on Mondays'], ans: 1, explain: 'News creates chaos. Even correct analysis can get stopped out by a news spike. Sit on your hands.' }] },
    ],
  },
  {
    id: 'risk-management', title: 'Risk Management', icon: '🛡️', color: '#26C281',
    desc: 'The skill that separates surviving traders from blown accounts', premium: false,
    lessons: [
      { id: 'rm-1', title: 'The 1% Rule', xp: 25, slides: [{ buddy: '🌟', text: 'The 1% rule: never risk more than 1% of your total account on a single trade. This is the most important rule in trading.', detail: 'On a $10,000 account, max risk per trade = $100. On a $1,000 account = $10. Simple, powerful, non-negotiable.' }, { buddy: '🤔', text: 'With the 1% rule, you can lose 20 trades in a row and still have 80% of your account. Without it, 20 losses at 5% each = account gone.', detail: 'Drawdown recovery is brutal. Losing 50% means you need 100% gain to break even. Protect capital above all else.' }, { buddy: '😉', text: 'Even professional traders with 70%+ win rates use strict risk per trade rules. Consistency in risk = consistency in results.', detail: 'The 1% rule lets you survive losing streaks (which every trader experiences) and live to trade another day.' }], quiz: [{ q: '$5,000 account. Max risk per trade at 1%?', opts: ['$500', '$50', '$5', '$5,000'], ans: 1, explain: '$5,000 × 1% = $50 max risk. Simple calculation, life-saving discipline.' }, { q: 'Risking 10% per trade means after 10 losses in a row...', opts: ['You lose 10% of your account', 'You lose 65% of your account (compounding losses)', 'You lose exactly 100%', 'Nothing significant happens'], ans: 1, explain: 'Compounding losses are brutal. 10 losses at 10% each = 65% drawdown. You need 190% just to break even.' }, { q: 'Professional traders use strict risk rules because...', opts: ['Regulations require it', 'Consistency in risk = consistency in long-term results and survival through losing streaks', 'It makes trades more exciting', 'Brokers recommend it'], ans: 1, explain: 'Even pros have losing streaks. Strict risk management ensures no single streak can end your trading career.' }] },
      { id: 'rm-2', title: 'Position Sizing', xp: 30, slides: [{ buddy: '🌟', text: 'Position sizing is calculating exactly how many lots to trade based on your account size, risk %, and stop loss distance. It\'s not guesswork — it\'s math.', detail: 'Formula: Position Size = (Account × Risk%) ÷ (Stop Loss in pips × Pip Value). Do this before EVERY trade.' }, { buddy: '🤔', text: 'Example: $10,000 account, 1% risk = $100. Stop loss = 20 pips. Pip value on EUR/USD standard lot = $10. Position = $100 ÷ (20 × $10) = 0.5 lots.', detail: 'Never size your position based on gut feeling. Math protects you when emotions try to take over.' }, { buddy: '😉', text: 'When your account grows, your position size grows automatically — because you\'re always risking 1% of the new total. This is how accounts compound safely.', detail: 'Percentage-based risk management means you naturally trade bigger as you win and smaller as you lose. Built-in protection.' }], quiz: [{ q: 'Position sizing should be based on...', opts: ['Gut feeling about the trade', 'Mathematical calculation using account size, risk %, and stop loss', 'How confident you feel', 'Previous trade results'], ans: 1, explain: 'Position sizing is pure math. Remove emotion from the calculation — it\'s the only way to be consistent.' }, { q: '$10,000 account, 1% risk, 50 pip stop. Pip value = $10. Position size?', opts: ['1 standard lot', '0.5 lots', '0.2 lots', '2 lots'], ans: 2, explain: '$100 risk ÷ (50 pips × $10) = $100 ÷ $500 = 0.2 lots. Math, not guesswork.' }, { q: 'As your account grows, percentage-based sizing means...', opts: ['Risk stays the same in dollar terms', 'Position sizes grow naturally with your account', 'You must manually adjust every time', 'Risk percentage increases'], ans: 1, explain: 'Percentage-based risk scales automatically. Bigger account = bigger positions without changing the rule.' }] },
      { id: 'rm-3', title: 'Drawdown & Recovery', xp: 25, slides: [{ buddy: '😤', text: 'Drawdown is the peak-to-trough decline in your account. A 20% drawdown means your account fell 20% from its highest point.', detail: 'All traders experience drawdown. The difference between good and bad traders is HOW they handle it.' }, { buddy: '🤔', text: 'The maths of recovery is brutal. Down 10% requires 11.1% to recover. Down 25% requires 33.3%. Down 50% requires 100%. Down 75% requires 300%.', detail: 'This is why protecting capital is more important than making profits. Losses are exponentially harder to recover from.' }, { buddy: '😊', text: 'Set a maximum drawdown rule — e.g. if you\'re down 10% on the month, stop trading for the rest of the month. This prevents catastrophic losses.', detail: 'Professional funds typically have 20% max drawdown rules. If breached, trading stops. Apply the same discipline to yourself.' }], quiz: [{ q: 'You\'re down 50% on your account. You need to gain how much to break even?', opts: ['50%', '75%', '100%', '25%'], ans: 2, explain: 'If $10,000 drops to $5,000, you need 100% gain on $5,000 to get back to $10,000. Protect capital obsessively.' }, { q: 'A monthly maximum drawdown rule helps because...', opts: ['It limits your trading activity unnecessarily', 'It prevents bad months from becoming catastrophic account-ending events', 'Brokers require it', 'It increases profits somehow'], ans: 1, explain: 'Stopping after a set drawdown level breaks the revenge trading cycle and preserves capital for better conditions.' }, { q: 'The most important goal in trading is...', opts: ['Making maximum profit every month', 'Never losing a trade', 'Preserving capital and surviving long enough to become consistent', 'Trading as many setups as possible'], ans: 2, explain: 'Longevity beats short-term performance every time. You can\'t compound what you\'ve already lost.' }] },
      { id: 'rm-4', title: 'Risk:Reward Mastery', xp: 30, slides: [{ buddy: '🌟', text: 'Risk:Reward (R:R) is how much you make relative to how much you risk. 1:2 means risk $1 to make $2. 1:3 means risk $1 to make $3.', detail: 'R:R fundamentally changes what win rate you need to be profitable. Understanding this is one of the biggest mindset shifts in trading.' }, { buddy: '🤔', text: 'At 1:2 R:R you only need to be right 34% of the time to break even. At 1:3 you only need 25%. Most beginners don\'t realise this.', detail: 'You can be wrong more than you\'re right and still make money. Win rate is overrated. R:R is everything.' }, { buddy: '😉', text: 'Never take a trade with less than 1:2 R:R. If you can\'t identify a target that\'s at least 2x your stop, skip the trade.', detail: 'Low R:R trades require very high win rates to be profitable. High R:R trades give you room to be wrong and still profit.' }], quiz: [{ q: 'At a 1:3 R:R, you need what win rate to break even?', opts: ['50%', '33%', '25%', '75%'], ans: 2, explain: 'At 1:3, every winner covers 3 losers. You break even at 25% win rate. Anything above = profit.' }, { q: 'You see a setup with a 1:0.5 R:R (risk $100 to make $50). You should...', opts: ['Take it — any profit is good', 'Skip it — R:R is too low, win rate needed is unsustainably high', 'Take it with smaller size', 'It depends on gut feeling'], ans: 1, explain: 'At 1:0.5 you need 67%+ win rate to profit. Consistently achieving this is almost impossible. Skip.' }, { q: 'Win rate is less important than R:R because...', opts: ['Win rate doesn\'t matter at all', 'High R:R allows you to be wrong more than right and still be profitable', 'Brokers prefer high R:R', 'It\'s not — win rate matters more'], ans: 1, explain: 'A trader with 40% win rate and 1:3 R:R makes more than one with 70% win rate and 1:0.5 R:R. Math wins.' }] },
    ],
  },
  {
    id: 'crypto', title: 'Crypto & Bitcoin', icon: '🪙', color: '#FF9600',
    desc: 'Navigate the world\'s most volatile asset class', premium: false,
    lessons: [
      { id: 'cr-1', title: 'What Is Crypto?', xp: 20, slides: [{ buddy: '🌟', text: 'Cryptocurrency is digital money secured by cryptography. Bitcoin was the first in 2009 — there are now thousands of coins, but Bitcoin (BTC) dominates.', detail: 'Unlike forex or stocks, crypto trades 24/7/365. No sessions, no closing time. This creates unique opportunities and risks.' }, { buddy: '🤔', text: 'Bitcoin\'s price is driven by supply and demand, halving events (every 4 years supply is cut in half), institutional adoption, and macro sentiment.', detail: 'Bitcoin has a fixed supply of 21 million coins. Scarcity + demand = value. This is fundamentally different from fiat currency.' }, { buddy: '😉', text: 'Bitcoin typically leads the whole market. When BTC goes up, altcoins often follow. When BTC dumps, everything dumps harder. Watch BTC first.', detail: 'BTC dominance (BTC.D) shows Bitcoin\'s market share. Rising dominance = altcoins underperforming. Falling = altcoin season.' }], quiz: [{ q: 'What makes Bitcoin\'s supply unique?', opts: ['It increases every year', 'It\'s fixed at 21 million coins maximum', 'Central banks control it', 'It has no fixed supply'], ans: 1, explain: 'Bitcoin\'s 21 million cap is coded into the protocol. Scarcity is a core part of Bitcoin\'s value proposition.' }, { q: 'When Bitcoin dumps sharply, altcoins typically...', opts: ['Pump — people flee to alternatives', 'Dump even harder — BTC leads the whole market', 'Stay flat', 'Move independently'], ans: 1, explain: 'Bitcoin is the market. Altcoins have higher beta — they fall further in BTC downturns and rise faster in upturns.' }, { q: 'A Bitcoin halving means...', opts: ['Bitcoin splits into two coins', 'The block reward for miners is cut in half, reducing new supply', 'Prices halve automatically', 'Mining difficulty doubles'], ans: 1, explain: 'Every ~4 years, halving cuts new BTC supply entering the market. Historically precedes major bull markets.' }] },
      { id: 'cr-2', title: 'Trading Crypto vs Forex/Gold', xp: 25, slides: [{ buddy: '🤔', text: 'Crypto is significantly more volatile than forex or gold. BTC can move 10-20% in a single day. Gold might move 1-2%. This means bigger opportunities AND bigger risks.', detail: 'Higher volatility = wider stop losses needed, smaller position sizes, and much faster moves. Adjust your strategy accordingly.' }, { buddy: '🌟', text: 'Crypto markets are open 24/7 — including weekends. This creates unique weekend gaps and Monday opens that don\'t exist in forex. Liquidity can also be lower at night.', detail: 'Weekend moves can be sharp with lower liquidity. Many traders reduce positions going into weekends to manage gap risk.' }, { buddy: '😉', text: 'The same technical analysis works on crypto: support/resistance, candlestick patterns, MA9, trendlines. Price action is price action — charts don\'t lie regardless of the asset.', detail: 'Don\'t learn a completely new system for crypto. Apply what you know. The patterns repeat because human psychology doesn\'t change.' }], quiz: [{ q: 'Compared to gold, Bitcoin is...', opts: ['Less volatile', 'Similarly volatile', 'Significantly more volatile — can move 10-20% in a day', 'Completely unpredictable with no patterns'], ans: 2, explain: 'BTC\'s volatility requires wider stops, smaller sizes, and faster reaction times than gold or forex.' }, { q: 'Crypto\'s 24/7 nature creates...', opts: ['No risks at all', 'Weekend gap risk and potentially lower liquidity at night', 'More predictable price action', 'Better spreads always'], ans: 1, explain: 'No market close means no overnight gaps in the traditional sense, but weekends can see sharp thin-market moves.' }, { q: 'Does TA (technical analysis) work on crypto?', opts: ['No — crypto is completely random', 'Yes — price action patterns repeat because human psychology is universal', 'Only on Bitcoin, not altcoins', 'Only on daily charts'], ans: 1, explain: 'Charts show human psychology. Fear, greed, and crowd behaviour create the same patterns across all markets.' }] },
      { id: 'cr-3', title: 'On-Chain & Market Cycles', xp: 30, slides: [{ buddy: '🌟', text: 'Bitcoin moves in roughly 4-year cycles tied to halvings: accumulation phase, bull market, distribution, bear market. Knowing where you are in the cycle is powerful context.', detail: 'Buying in the bear market accumulation phase and selling in the bull market distribution phase is the simplest long-term crypto strategy.' }, { buddy: '🤔', text: 'On-chain metrics show what\'s happening inside the blockchain. HODL waves, exchange inflows/outflows, and whale wallet movements give clues about smart money positioning.', detail: 'When whales move BTC to exchanges = potential sell pressure. When they move off exchanges = likely holding long term. Watch the flows.' }, { buddy: '😉', text: 'The Fear & Greed Index (0-100) measures market sentiment. Extreme fear (0-20) historically = buying opportunity. Extreme greed (80-100) = time to reduce exposure.', detail: 'Buy when others are fearful, sell when others are greedy. This Warren Buffett principle applies perfectly to crypto cycles.' }], quiz: [{ q: 'Bitcoin\'s 4-year cycle is tied to...', opts: ['US election cycles', 'Halving events that cut new supply every ~4 years', 'Random market forces', 'Central bank decisions'], ans: 1, explain: 'Halvings reduce supply shock every 4 years. Combined with growing demand, this historically drives bull markets.' }, { q: 'Whales moving BTC TO exchanges typically signals...', opts: ['Long-term holding — bullish', 'Potential selling pressure — bearish', 'Mining activity', 'Nothing significant'], ans: 1, explain: 'Exchanges = selling ready. Moving coins to exchanges often precedes distribution. Watch large wallet flows.' }, { q: 'The Fear & Greed Index at 10 (Extreme Fear) suggests...', opts: ['Sell everything immediately', 'Historically a buying opportunity — others are panic selling', 'Market is about to crash further', 'Ignore — index is useless'], ans: 1, explain: 'Extreme fear = capitulation. Most weak hands have sold. Historically, extreme fear zones precede recoveries.' }] },
      { id: 'cr-4', title: 'Crypto Risk Management', xp: 30, slides: [{ buddy: '😤', text: 'Crypto requires stricter risk management than any other asset. The volatility that creates huge opportunities also creates devastating losses. Never risk more than 0.5-1% per trade.', detail: 'Many retail traders blow their crypto accounts by sizing too large during volatile moves. A 20% candle against you with 5% risk = gone.' }, { buddy: '🤔', text: 'Always use a hardware wallet or reputable exchange for holding. Not your keys, not your coins. FTX, Celsius, and others collapsed taking user funds. Self-custody matters.', detail: 'For trading, use regulated exchanges. For holding longer term, consider moving to a hardware wallet (Ledger, Trezor) for security.' }, { buddy: '😊', text: 'Never invest more in crypto than you\'re comfortable losing entirely. It\'s a high risk, high reward asset class. Treat it as speculative and size accordingly.', detail: 'A common approach: keep most wealth in safer assets, allocate a defined % to crypto speculation. Never bet the house.' }], quiz: [{ q: 'Recommended risk per trade in crypto vs forex?', opts: ['Higher in crypto — more volatile = more opportunity', 'Same — risk management doesn\'t change', 'Lower in crypto — volatility requires tighter position sizing', 'Risk management doesn\'t apply to crypto'], ans: 2, explain: 'Crypto\'s higher volatility means wider stops needed = smaller positions to maintain the same dollar risk. Size DOWN.' }, { q: '"Not your keys, not your coins" means...', opts: ['Never use crypto', 'Only exchange-held crypto is safe', 'If you don\'t control the private keys, you don\'t truly own the crypto', 'Always keep crypto on exchanges'], ans: 2, explain: 'Exchange collapses (FTX, Celsius) wiped out user funds. Self-custody via hardware wallet = true ownership.' }, { q: 'The right attitude toward crypto allocation is...', opts: ['All-in — highest risk highest reward', 'Only invest what you\'re comfortable losing entirely', 'Never invest in crypto', 'Always buy the dip regardless of size'], ans: 1, explain: 'Crypto is speculative. Size your allocation to your risk tolerance. Never bet money you can\'t afford to lose.' }] },
    ],
  },
  {
    id: 'options-futures', title: 'Options & Futures', icon: '📈', color: '#CE82FF',
    desc: 'Understand derivatives — the tools professionals use', premium: false,
    lessons: [
      { id: 'of-1', title: 'What Are Futures?', xp: 25, slides: [{ buddy: '🌟', text: 'A futures contract is an agreement to buy or sell an asset at a predetermined price at a specific future date. It\'s a binding contract — both sides must fulfill it.', detail: 'Gold futures (XAUUSD on CME), oil futures, S&P 500 futures — these are what institutions trade. The spot gold price you see is influenced by futures markets.' }, { buddy: '🤔', text: 'Futures use significant leverage and have expiry dates. When a contract expires, you either close it or roll to the next month\'s contract.', detail: 'Rollover causes what traders call "contango" (future price > spot) or "backwardation" (future price < spot). This affects pricing.' }, { buddy: '😉', text: 'Retail traders mostly access futures through CFDs (Contracts for Difference) which mirror futures pricing without the complexity of actual futures contracts.', detail: 'When you trade XAU/USD with most retail brokers, you\'re trading a CFD that tracks gold futures. Same exposure, simpler mechanics.' }], quiz: [{ q: 'A futures contract is...', opts: ['A suggestion to trade at a future price', 'A binding agreement to buy/sell at a set price on a future date', 'A type of stock option', 'Only used by retail traders'], ans: 1, explain: 'Futures = binding contracts. Both parties must fulfill the agreement unless the contract is closed before expiry.' }, { q: 'Futures contracts have...', opts: ['No end date', 'Expiry dates — after which they must be settled or rolled', 'Weekly settlements only', 'Monthly automatic renewals'], ans: 1, explain: 'Futures expire. Traders must close or roll positions before expiry to avoid physical delivery or cash settlement.' }, { q: 'Most retail traders access futures through...', opts: ['Direct CME exchange accounts', 'CFDs — contracts that mirror futures pricing', 'Options only', 'Physical gold purchases'], ans: 1, explain: 'CFDs let retail traders get futures-like exposure without the complexity of actual futures accounts. Simpler but similar risk.' }] },
      { id: 'of-2', title: 'Options Basics', xp: 30, slides: [{ buddy: '🌟', text: 'An option gives you the RIGHT (not obligation) to buy or sell an asset at a specific price before a certain date. Unlike futures, you can let options expire worthless.', detail: 'Call option = right to BUY. Put option = right to SELL. You pay a premium upfront for this right. Max loss = premium paid.' }, { buddy: '🤔', text: 'Options are used for two main purposes: speculation (leveraged bets on direction) and hedging (protecting existing positions).', detail: 'If you hold gold and fear a short-term dip, buying a put option hedges your downside. Options are insurance policies for your portfolio.' }, { buddy: '😉', text: 'Options have three key components: Strike price (the agreed price), Expiry date (when the right expires), and Premium (what you pay for the option).', detail: 'An option is "in the money" when it has intrinsic value (call above market, put below market). "Out of the money" = no intrinsic value yet.' }], quiz: [{ q: 'A Call option gives you the right to...', opts: ['Sell an asset at a set price', 'Buy an asset at a set price', 'Sell and buy simultaneously', 'Receive a dividend'], ans: 1, explain: 'Call = right to buy. Put = right to sell. You\'re not obligated to exercise — you choose based on market conditions.' }, { q: 'The maximum loss when buying an option is...', opts: ['Unlimited — prices can fall forever', 'The premium paid for the option', '50% of the strike price', 'Fixed at 10%'], ans: 1, explain: 'As an option buyer, max loss = premium paid. The option simply expires worthless. Defined, limited risk.' }, { q: 'Options are used for hedging because...', opts: ['They\'re cheaper than stocks', 'They act like insurance — protecting existing positions from adverse moves', 'Regulators require it', 'They always profit'], ans: 1, explain: 'A protective put on a stock position caps your downside. Like buying insurance — small cost, big protection.' }] },
      { id: 'of-3', title: 'Using Derivatives Safely', xp: 25, slides: [{ buddy: '😤', text: 'Derivatives (futures and options) are powerful but dangerous. They\'re leveraged instruments — small moves create large gains OR losses. Beginners should understand before trading.', detail: 'Many retail traders lose money on options because they buy short-dated out-of-the-money calls and let them expire worthless repeatedly.' }, { buddy: '🤔', text: 'Time decay (Theta) is options\' biggest enemy for buyers. Every day that passes, the option loses value — even if the stock doesn\'t move. Sellers benefit from time decay.', detail: 'This is why experienced traders often sell options rather than buy them. Time is on the seller\'s side.' }, { buddy: '😊', text: 'Start with understanding, not trading. Paper trade (simulate) options for months before risking real money. The learning curve is steep but the tools are powerful once mastered.', detail: 'Options strategies like covered calls and protective puts are used by institutions to generate income and manage risk simultaneously.' }], quiz: [{ q: 'Time decay in options (Theta) means...', opts: ['Options get more valuable over time', 'Options lose value daily as expiry approaches, even without price movement', 'Time has no effect on options', 'Only affects put options'], ans: 1, explain: 'Theta = time decay. Option buyers fight against time. Every day closer to expiry, the option loses value if not in the money.' }, { q: 'Before trading real options, you should...', opts: ['Jump in immediately — learn by doing with real money', 'Paper trade (simulate) for months to understand the mechanics', 'Only trade weekly options', 'Ask your broker to trade for you'], ans: 1, explain: 'Options are complex. Paper trading lets you make mistakes without losing real money. Master the theory first.' }, { q: 'Options sellers (not buyers) benefit from...', opts: ['Big price movements', 'Time decay — the option expires worthless and they keep the premium', 'Rising volatility', 'Expiry extensions'], ans: 1, explain: 'Selling options = collecting premium upfront. If the option expires worthless, the seller keeps everything. Time is their ally.' }] },
      { id: 'of-4', title: 'Derivatives & Gold Trading', xp: 30, slides: [{ buddy: '🌟', text: 'When you trade XAU/USD with a retail broker, you\'re trading a gold derivative — not physical gold. Understanding this explains several quirks of gold pricing.', detail: 'Gold futures on CME (COMEX) set the benchmark price. Your broker\'s XAU/USD price follows this with a spread added.' }, { buddy: '🤔', text: 'Large option positions on gold (especially at round numbers like $2,500, $3,000) act as magnets for price. When big options expire, price often gravitates toward these strikes.', detail: 'This is called "max pain" — the price where the most options expire worthless, causing maximum loss for option buyers.' }, { buddy: '😉', text: 'Commitment of Traders (COT) report shows what large commercial traders (hedgers) and large speculators are doing in gold futures. Extremes often signal reversals.', detail: 'When commercial hedgers (who are usually right long-term) are heavily net long, gold often rallies. COT is a powerful contrarian indicator.' }], quiz: [{ q: 'When you trade XAU/USD with a retail broker, you\'re trading...', opts: ['Physical gold stored in a vault', 'A gold derivative (CFD) that tracks futures prices', 'Gold mining stocks', 'A gold ETF'], ans: 1, explain: 'Retail XAU/USD is a CFD tracking COMEX gold futures. No physical gold changes hands — it\'s a price derivative.' }, { q: 'Large round-number option strikes on gold ($2,500, $3,000) create...', opts: ['Random price levels', 'Price magnets — markets often gravitate toward these on option expiry', 'Support levels only', 'No significant effect'], ans: 1, explain: 'Max pain theory: price moves toward the strike where most options expire worthless. Round numbers cluster option activity.' }, { q: 'The COT report shows...', opts: ['Daily price history', 'Positioning of large commercial and speculative traders in futures markets', 'Options expiry dates', 'Central bank gold reserves'], ans: 1, explain: 'COT = Commitment of Traders. Shows who holds what in futures markets. Commercial hedger extremes = powerful contrarian signal.' }] },
    ],
  },
  {
    id: 'central-banks', title: 'Central Banks & Macro', icon: '🏛️', color: '#FF4B4B',
    desc: 'Understand the forces that truly move all markets', premium: false,
    lessons: [
      { id: 'cb-1', title: 'What Do Central Banks Do?', xp: 25, slides: [{ buddy: '🌟', text: 'Central banks (Fed, ECB, BOE, BOJ) control monetary policy — primarily interest rates and money supply. Their decisions move every market on the planet.', detail: 'The US Federal Reserve is the most powerful. When the Fed speaks, gold, USD, stocks, and crypto all react within seconds.' }, { buddy: '🤔', text: 'Two main tools: interest rates (price of money) and quantitative easing/tightening (expanding or contracting money supply). These create the macro backdrop for all trading.', detail: 'Low rates + QE = cheap money flowing into risk assets (stocks, gold). High rates + QT = money becoming scarce, risk assets sell off.' }, { buddy: '😉', text: 'Central bank meetings are the highest-impact calendar events. The Fed meets 8 times per year. Even the language used in statements moves markets before any rate decision.', detail: '"Hawkish" language (rate hikes coming) = USD strength, gold weakness. "Dovish" language (cuts coming) = USD weakness, gold strength.' }], quiz: [{ q: 'The most powerful central bank for global markets is...', opts: ['European Central Bank (ECB)', 'Bank of England (BOE)', 'US Federal Reserve (Fed)', 'Bank of Japan (BOJ)'], ans: 2, explain: 'The Fed controls USD, the world\'s reserve currency. Its decisions impact every market and currency globally.' }, { q: '"Hawkish" central bank language means...', opts: ['Rate cuts are coming — bullish for risk', 'Rate hikes are coming — USD strengthens, gold often weakens', 'No changes to policy', 'The bank is concerned about growth'], ans: 1, explain: 'Hawkish = inflation-fighting = rate hikes = stronger USD. Gold often weakens in hawkish environments.' }, { q: 'Quantitative Easing (QE) means...', opts: ['The central bank raises rates', 'The central bank creates money to buy assets — expanding money supply', 'Banks are restricted from lending', 'Government cuts spending'], ans: 1, explain: 'QE = printing money to buy bonds. Increases money supply. Historically bullish for gold and risk assets.' }] },
      { id: 'cb-2', title: 'Interest Rates & Markets', xp: 30, slides: [{ buddy: '🌟', text: 'Interest rates are the price of money. High rates = expensive borrowing = less spending = lower inflation. Low rates = cheap borrowing = more spending = potential inflation.', detail: 'Everything in finance is ultimately tied to interest rates. They\'re the gravitational force of all asset prices.' }, { buddy: '🤔', text: 'The rate cycle: economy overheats → inflation rises → central bank hikes rates → economy slows → inflation falls → central bank cuts rates → cycle repeats.', detail: 'Understanding where we are in the rate cycle tells you which assets to favor: gold thrives in rate-cut cycles, USD in rate-hike cycles.' }, { buddy: '😉', text: 'Real interest rates (nominal rate minus inflation) matter most for gold. When real rates are negative (inflation beats rate), gold is extremely attractive as a store of value.', detail: 'Negative real rates = 2020-2021. Gold hit all-time highs. When real rates turned positive (2022), gold struggled for 18 months.' }], quiz: [{ q: 'High interest rates generally cause...', opts: ['More spending and investment', 'Less borrowing, slower growth, lower inflation', 'Weaker currency', 'Higher gold prices immediately'], ans: 1, explain: 'High rates make credit expensive. Less borrowing = less spending = lower economic activity = lower inflation. The intended effect.' }, { q: 'Gold is most bullish when real rates are...', opts: ['High and rising', 'Positive but stable', 'Negative — inflation exceeds the interest rate', 'Zero exactly'], ans: 2, explain: 'Negative real rates = cash loses purchasing power. Gold (which has no yield) becomes more attractive as a store of value.' }, { q: 'The rate cycle typically goes...', opts: ['Random — no predictable pattern', 'Overheat → hike → slow → cut → overheat (repeat)', 'Only hikes, never cuts', 'Quarterly changes always'], ans: 1, explain: 'Rate cycles are long (years) but predictable in structure. Position accordingly for each phase.' }] },
      { id: 'cb-3', title: 'Reading the Fed', xp: 30, slides: [{ buddy: '🌟', text: 'The Fed communicates through: FOMC statements (8x/year), press conferences (after each meeting), minutes (3 weeks after), and speeches by Fed officials.', detail: 'Markets move on expectations of Fed moves — not just the actual moves. "Buy the rumour, sell the news" is especially true for Fed meetings.' }, { buddy: '🤔', text: 'The "dot plot" shows where each Fed official expects rates to be over the next few years. A hawkish shift in the dot plot = USD bullish, gold bearish. And vice versa.', detail: 'Even tiny changes in the dot plot (e.g., one fewer rate cut expected) can move gold by $20-30 within minutes of release.' }, { buddy: '😉', text: 'CME FedWatch Tool shows the market\'s probability of rate changes at each meeting. When these probabilities shift dramatically, markets reprice immediately.', detail: 'Checking FedWatch before trading gold tells you what the market is pricing in. If expectations shift, gold WILL react. Be prepared.' }], quiz: [{ q: 'Markets react to Fed meetings based on...', opts: ['Only the actual rate decision', 'Expectations vs reality — surprises move markets most', 'The time of day of the announcement', 'Which officials vote how'], ans: 1, explain: '"Buy the rumour, sell the news." If markets price in a 0.5% hike and Fed only does 0.25%, USD can DROP despite the hike.' }, { q: 'The Fed\'s "dot plot" shows...', opts: ['Current interest rates only', 'Where Fed officials expect rates to be in coming years', 'Economic growth forecasts', 'Inflation only'], ans: 1, explain: 'Dot plot = 18 Fed officials\' individual rate projections plotted. Shifts in the median dot move markets significantly.' }, { q: 'CME FedWatch Tool is useful for traders because...', opts: ['It predicts stock prices', 'It shows market probability of rate changes — helps position for repricing', 'It tracks gold prices', 'It\'s required by regulators'], ans: 1, explain: 'FedWatch shows what markets are pricing in. When expectations shift (big moves), markets reprice fast. Get ahead of it.' }] },
      { id: 'cb-4', title: 'Macro Trading Strategy', xp: 35, slides: [{ buddy: '🌟', text: 'Macro trading means taking positions based on big-picture economic trends rather than just chart patterns. The best traders combine both: macro for direction, TA for timing.', detail: 'If macro is bullish gold (dovish Fed, weak USD, rising inflation fears), you look for long setups. If macro is bearish gold, you look for shorts. Simple filter.' }, { buddy: '🤔', text: 'The macro calendar for gold traders: FOMC meetings, NFP, CPI, PPI, GDP, PMI. Know when these are. Trade around them or sit out entirely — but never be caught by surprise.', detail: 'Set calendar reminders for the week\'s high-impact events. Enter and exit before if needed. Re-enter when dust settles.' }, { buddy: '😉', text: 'The biggest macro gold trades happen at inflection points: first rate cut of a cycle, peak inflation, recession fears. These create weeks-long trends that are easier to trade.', detail: 'September 2024: Fed started cutting rates. Gold rallied from $2,500 to $2,800+ in weeks. Macro context + patience = massive moves.' }], quiz: [{ q: 'Macro trading combined with TA means...', opts: ['Ignoring charts entirely', 'Using macro for direction bias, TA for precise entry timing', 'Only trading news events', 'Never holding positions overnight'], ans: 1, explain: 'Macro gives you the big picture direction. TA gives you the entry. Together = high conviction trades with clear reasoning.' }, { q: 'The most important macro events for gold traders are...', opts: ['Corporate earnings', 'FOMC meetings, NFP, CPI — USD and rate-sensitive events', 'Housing data', 'Retail sales only'], ans: 1, explain: 'Gold is primarily driven by USD strength/weakness and real rates — both controlled by Fed policy and inflation data.' }, { q: 'The biggest gold trending moves occur at...', opts: ['Random times', 'Macro inflection points — first rate cuts, peak inflation, recession fears', 'Only Asian session', 'End of month always'], ans: 1, explain: 'Macro inflection points create new multi-week trends as money repositions for the new economic environment.' }] },
    ],
  },
  {
    id: 'fibonacci', title: 'Fibonacci & Advanced TA', icon: '🌀', color: '#CE82FF',
    desc: 'Master Fibonacci and advanced technical tools', premium: false,
    lessons: [
      { id: 'fib-1', title: 'Fibonacci Retracements', xp: 30, slides: [{ buddy: '🌟', text: 'Fibonacci retracement levels (23.6%, 38.2%, 50%, 61.8%, 78.6%) mark potential support/resistance zones within a trending move\'s pullback.', detail: 'Based on the Fibonacci sequence, these ratios appear throughout nature and markets. Traders watch them because other traders watch them — self-fulfilling.' }, { buddy: '🤔', text: 'How to draw: identify a clear swing high and swing low, draw the tool from low to high (for uptrend retracement). The levels appear automatically.', detail: 'The 61.8% level (the "golden ratio") is the most powerful. Deep pullbacks to this level in a strong trend often provide excellent entries.' }, { buddy: '😉', text: 'Fibonacci levels become high-probability when they coincide with other factors: previous S/R levels, MA9, order blocks, or trend line touches.', detail: 'A Fibonacci 61.8% pullback that also hits a previous resistance-turned-support level with a bullish candlestick = very high probability entry.' }], quiz: [{ q: 'The most powerful Fibonacci level is...', opts: ['23.6%', '38.2%', '50%', '61.8% — the golden ratio'], ans: 3, explain: '61.8% is the golden ratio, derived from the Fibonacci sequence. It\'s the deepest common retracement before continuation.' }, { q: 'To draw a Fibonacci retracement on an uptrend pullback, you draw from...', opts: ['High to Low', 'Low to High', 'Any two points', 'Only closing prices'], ans: 1, explain: 'Uptrend retracement = draw from the swing low to the swing high. Levels show potential support on the pullback.' }, { q: 'A Fibonacci level is highest probability when...', opts: ['It stands alone', 'It coincides with other factors: S/R, MA, order blocks, trendlines', 'It\'s the 23.6% level', 'Price is moving fast toward it'], ans: 1, explain: 'Confluence = strength. Fibonacci + S/R + candlestick signal = multiple reasons to enter at the same level.' }] },
      { id: 'fib-2', title: 'Fibonacci Extensions', xp: 30, slides: [{ buddy: '🌟', text: 'Fibonacci extensions project where a move WILL GO after a retracement — giving you profit targets. Common extension levels: 127.2%, 161.8%, 200%, 261.8%.', detail: 'Draw extensions from the previous swing low, through the swing high, to the retracement low. Extensions project beyond the previous high.' }, { buddy: '🤔', text: 'The 161.8% extension is the most common target for a strong trending move. Many traders set their take profit here automatically.', detail: 'If gold retraces to the 61.8% level and bounces, the 161.8% extension from the original swing gives you a measured target.' }, { buddy: '😉', text: 'Combining retracements and extensions: enter at 61.8% retracement, target 161.8% extension. This typically gives you excellent R:R — often 1:3 or better.', detail: 'This framework turns Fibonacci from a vague idea into a precise entry + target system with clear R:R.' }], quiz: [{ q: 'Fibonacci extensions are used for...', opts: ['Finding entry points', 'Setting profit targets beyond the previous high/low', 'Identifying reversals', 'Measuring drawdown'], ans: 1, explain: 'Extensions project where a move will travel after completing a retracement. They\'re your target, not your entry.' }, { q: 'The most common Fibonacci extension target is...', opts: ['127.2%', '161.8%', '200%', '261.8%'], ans: 1, explain: '161.8% is the golden ratio extension. Most trending moves after a retracement target this level before pausing.' }, { q: 'Entering at the 61.8% retracement and targeting the 161.8% extension typically gives...', opts: ['Poor R:R — not worth it', 'Excellent R:R — often 1:3 or better', 'Exactly 1:1 R:R', 'Unpredictable R:R'], ans: 1, explain: 'The distance from 61.8% entry to 161.8% target is roughly 2-3x the distance from entry to stop. Great R:R.' }] },
      { id: 'fib-3', title: 'Volume Profile & POC', xp: 35, slides: [{ buddy: '🌟', text: 'Volume Profile shows how much volume was traded at each price level over a given period. This reveals where the market spent the most time — the Point of Control (POC).', detail: 'The POC is the price where the most volume was traded. It acts as a magnet — price often returns to the POC after moving away.' }, { buddy: '🤔', text: 'Value Area (VA) is the price range where 70% of volume occurred. The upper and lower edges of the VA often act as support and resistance.', detail: 'When price breaks out of the Value Area, it often moves quickly (thin volume areas). When inside the VA, it tends to chop.' }, { buddy: '😉', text: 'Combining volume profile with Fibonacci: if the 61.8% retracement coincides with the POC or VA edge, that\'s extremely powerful confluence for an entry.', detail: 'Three things agreeing: price, Fibonacci level, AND where most volume was traded. That\'s as high-probability as it gets.' }], quiz: [{ q: 'The Point of Control (POC) in Volume Profile is...', opts: ['The highest price traded', 'The price where the most volume was traded over the period', 'The average closing price', 'The most recent price'], ans: 1, explain: 'POC = the price that attracted the most trading activity. Acts as a magnet — price repeatedly gravitates back to it.' }, { q: 'The Value Area contains...', opts: ['100% of volume', '70% of volume — above and below are high/low value areas', '50% of volume', 'The day\'s range only'], ans: 1, explain: 'VA = 70% of volume distribution. VA edges = high-probability S/R. Breakouts from VA often move fast.' }, { q: 'Highest probability confluence using Volume Profile is...', opts: ['Trading at any price', 'When Fibonacci level + POC/VA edge coincide — two major reasons at one level', 'High volume areas only', 'Low volume areas for breakouts only'], ans: 1, explain: 'Fibonacci + Volume Profile confluence = price AND volume analysis agreeing. The strongest possible entry zone.' }] },
      { id: 'fib-4', title: 'Advanced Entry Techniques', xp: 40, slides: [{ buddy: '🌟', text: 'The "sniper entry" combines all elements: macro bias, HTF level, Fibonacci retracement, volume profile, AND a trigger candlestick. All five agreeing = highest conviction entry.', detail: 'Most traders enter too early (not enough confirmation) or too late (chasing). The sniper waits for all elements, then strikes with full position.' }, { buddy: '🤔', text: 'The 4-step entry checklist: (1) Macro/HTF bias confirmed. (2) Price at key confluence zone (Fib + S/R + Volume). (3) LTF trigger candle (pin bar, engulfing, doji reversal). (4) Enter on candle close.', detail: 'Each step is a filter. Most setups fail step 1 or 2 and never get to step 4. This selectivity is your edge.' }, { buddy: '😉', text: 'Trade management: once in, use a trailing stop to lock in profits as price moves in your favor. Move stop to breakeven when price reaches 1R. Trail behind structure.', detail: 'A trade that reaches 1R profit but you\'re stopped at breakeven is still a win. Protect capital first, maximise profits second.' }], quiz: [{ q: 'A "sniper entry" in trading means...', opts: ['Trading as fast as possible', 'Waiting for all required conditions to align before entering with full conviction', 'Only entering on news events', 'Using the smallest possible position'], ans: 1, explain: 'Sniper = patience + precision. Wait for everything to align. Enter only when the setup is undeniable. Quality over quantity.' }, { q: 'The first step in the 4-step entry checklist is...', opts: ['Find a candlestick pattern', 'Confirm macro/HTF bias — know the big picture direction first', 'Set your take profit', 'Check volume'], ans: 1, explain: 'Bias first. Everything else is filtering entry timing. If the big picture isn\'t clear, don\'t trade.' }, { q: 'Moving your stop to breakeven when price reaches 1R means...', opts: ['You\'ve locked in a guaranteed 1R profit', 'The trade can only break even or profit from here — risk eliminated', 'You should add to the position', 'The trade is over'], ans: 1, explain: 'Breakeven stop = free trade. If price reverses, you lose nothing. If it continues, you profit. Best risk management move available.' }] },
    ],
  },
  {
    id: 'swing', title: 'Swing Trading', icon: '📈', color: '#26C281', desc: 'Hold trades for days — bigger moves, less screen time', premium: true,
    lessons: [
      { id: 'sw-1', title: 'What Is Swing Trading?', xp: 25, slides: [{ buddy: '🌟', text: 'Swing trading means holding trades for hours to days — catching the bigger "swings" in price rather than intraday moves.', detail: 'Less screen time, bigger targets, more breathing room. Perfect if you can\'t watch charts all day.' }, { buddy: '🤔', text: 'Swing traders primarily use H4 and D1 timeframes for analysis and entries.', detail: 'The D1 gives the overall trend. H4 gives the swing structure. H1 gives the entry timing.' }, { buddy: '😉', text: 'The key advantage: you don\'t need to be at your screen all day. Set your trade, set your levels, let it run.', detail: 'This makes swing trading perfect for people who have school, work, or other commitments.' }], quiz: [{ q: 'Swing trading involves holding trades for...', opts: ['Seconds to minutes', 'Hours to days', 'Months to years', 'Exactly 24 hours'], ans: 1, explain: 'Swing traders hold from a few hours to several days, targeting larger price swings.' }, { q: 'Best timeframes for swing trading?', opts: ['M1, M5', 'M15, M30', 'H4, D1', 'Weekly only'], ans: 2, explain: 'H4 and D1 are the sweet spot for swing trading — enough detail without the noise.' }, { q: 'Main advantage of swing trading over day trading?', opts: ['More trades per day', 'Less screen time required', 'Always more profitable', 'No stop losses needed'], ans: 1, explain: 'Swing trading doesn\'t require constant screen monitoring — perfect for busy lifestyles.' }] },
      { id: 'sw-2', title: 'Swing Highs & Lows', xp: 30, slides: [{ buddy: '🌟', text: 'A swing high is a peak — a candle with lower highs on both sides. A swing low is a trough — a candle with higher lows on both sides.', detail: 'These are the building blocks of market structure. Every trend is made of swing highs and lows.' }, { buddy: '🤔', text: 'An uptrend = higher swing highs AND higher swing lows. A downtrend = lower swing highs AND lower swing lows.', detail: 'When this pattern breaks — when a higher low fails — that\'s your first warning the trend is changing.' }, { buddy: '😉', text: 'As a swing trader, you want to BUY at swing lows in an uptrend and SELL at swing highs in a downtrend.', detail: 'Trade WITH the structure. Don\'t fight the trend. Wait for price to come to your level.' }], quiz: [{ q: 'An uptrend is confirmed by...', opts: ['Lower highs and lower lows', 'Higher highs and higher lows', 'Flat price action', 'Random price movement'], ans: 1, explain: 'Uptrend = HH + HL. Each new swing high and swing low must be higher than the previous.' }, { q: 'Where should swing traders look to buy?', opts: ['At swing highs in uptrend', 'At swing lows in uptrend', 'At any random level', 'Only at round numbers'], ans: 1, explain: 'In an uptrend, buy at pullbacks to swing lows — you\'re buying with the trend at a discount.' }, { q: 'First sign a trend may be reversing?', opts: ['Volume decreases', 'A higher low fails to form', 'Price moves sideways', 'A doji appears'], ans: 1, explain: 'When an uptrend fails to make a higher low, it\'s the first warning the bulls are losing control.' }] },
      { id: 'sw-3', title: 'Holding Through Volatility', xp: 35, slides: [{ buddy: '😤', text: 'The hardest part of swing trading is holding through pullbacks. Price WILL move against you temporarily — that\'s normal.', detail: 'New swing traders panic-close positions at the first sign of retracement, then watch the trade go their way without them.' }, { buddy: '🤔', text: 'The solution: place your stop at a level that INVALIDATES your trade thesis, not just below recent price.', detail: 'If you\'re long because D1 is in an uptrend, your stop goes below the last significant swing low — not 10 pips below entry.' }, { buddy: '😊', text: 'Trust the timeframe. A D1 trade moving against you on M5 is completely normal. Zoom out and assess the bigger picture.', detail: 'If the D1 structure is still intact, your trade is still valid. Don\'t let lower timeframe noise shake you out.' }], quiz: [{ q: 'Price moves against your swing trade temporarily. You should...', opts: ['Close immediately', 'Assess if your trade thesis is still valid', 'Add more to your position', 'Panic'], ans: 1, explain: 'Retracements are normal in swing trading. Only close if price invalidates your original analysis.' }, { q: 'Where should your swing trade stop loss go?', opts: ['10 pips below entry', 'Where the trade thesis is invalidated', 'Random round number', 'No stop needed on swings'], ans: 1, explain: 'Stop goes where you\'re provably wrong — below the last significant swing low for longs.' }, { q: 'A D1 trade moving against you on M5 means...', opts: ['Exit immediately', 'Nothing — it\'s normal noise on a lower timeframe', 'Double your position', 'Switch direction'], ans: 1, explain: 'Lower timeframe noise is irrelevant to a D1 trade. Stay focused on the timeframe you traded.' }] },
      { id: 'sw-4', title: 'Swing Trading Gold', xp: 40, slides: [{ buddy: '🌟', text: 'Gold is one of the best pairs for swing trading. It has strong, clean trends and respects key levels beautifully on higher timeframes.', detail: 'Unlike forex pairs, gold often moves in clear impulse-correction patterns that are easy to identify on D1.' }, { buddy: '🤔', text: 'Key levels on gold D1 are often round numbers: 2600, 2650, 2700. These act as powerful support and resistance.', detail: 'Institutional orders cluster around round numbers. When gold approaches these, expect reactions.' }, { buddy: '😉', text: 'Swing trade gold by identifying the D1 trend, waiting for a pullback to a key level, then entering on H4 confirmation.', detail: 'D1 bias + key level + H4 pattern = high probability swing setup. Simple but powerful.' }], quiz: [{ q: 'Why is gold good for swing trading?', opts: ['It\'s the most volatile pair', 'It has strong clean trends and respects key levels', 'It never moves against you', 'Only gold can be swing traded'], ans: 1, explain: 'Gold trends well and respects key levels, making it ideal for swing trading strategies.' }, { q: 'Important levels on gold D1 often occur at...', opts: ['Random prices', 'Round numbers like 2600, 2650, 2700', 'Only Fibonacci levels', 'Only previous highs'], ans: 1, explain: 'Institutional order clustering around round numbers makes these powerful S&R levels on gold.' }, { q: 'A complete gold swing setup requires...', opts: ['Just a good feeling', 'D1 bias + key level + H4 confirmation', 'Only M5 analysis', 'News events only'], ans: 1, explain: 'Three-timeframe confirmation: D1 for bias, key level for location, H4 for timing.' }] },
    ],
  },
  {
    id: 'smc', title: 'Smart Money Concepts', icon: '🏦', color: '#CE82FF', desc: 'Trade like the institutions — understand what moves markets', premium: true,
    lessons: [
      { id: 'smc-1', title: 'What Is Smart Money?', xp: 30, slides: [{ buddy: '🌟', text: 'Smart money = banks, hedge funds, and institutions. They move billions and they move markets. Your job is to follow them, not fight them.', detail: 'Retail traders are the minority. Institutions set the direction. Understanding how they operate gives you a massive edge.' }, { buddy: '🤔', text: 'Institutions can\'t just buy at market — their orders are too large. They need to accumulate over time at specific price levels.', detail: 'This creates patterns we can identify: liquidity sweeps, order blocks, fair value gaps. These are their footprints.' }, { buddy: '😉', text: 'SMC is about reading the market from the institution\'s perspective — where are they building positions? Where are they hunting stops?', detail: 'When you understand WHY price moves to certain levels, trading becomes much clearer.' }], quiz: [{ q: 'Smart money refers to...', opts: ['Successful retail traders', 'Banks, hedge funds and institutions', 'Anyone who makes money', 'AI trading systems'], ans: 1, explain: 'Smart money = institutional players. They control the majority of market volume and direction.' }, { q: 'Why can\'t institutions just buy at market?', opts: ['They\'re not allowed to', 'Their orders are too large — they need to accumulate over time', 'They prefer limit orders', 'Market orders cost more'], ans: 1, explain: 'Institutional size means market orders would move price against them. They need liquidity to fill their positions.' }, { q: 'SMC trading is about...', opts: ['Using lots of indicators', 'Following institutional footprints in price action', 'Trading only news events', 'Always trading with the trend'], ans: 1, explain: 'SMC = reading institutional behaviour through price structure, liquidity, and order flow.' }] },
      { id: 'smc-2', title: 'Liquidity & Stop Hunts', xp: 35, slides: [{ buddy: '😤', text: 'Institutions need liquidity to fill their massive orders. Liquidity sits where retail stop losses cluster — at obvious highs and lows.', detail: 'This is why price often sweeps just below a key low or above a key high before reversing. The institution took your stop.' }, { buddy: '🤔', text: 'Equal highs and equal lows = liquidity pools. These are magnets for price. Institutions will target them before moving in the real direction.', detail: 'If you see a level that\'s been tested multiple times, institutions are watching it too — and planning to sweep it.' }, { buddy: '😉', text: 'The SMC entry: wait for the liquidity sweep (stop hunt), then enter in the opposite direction after confirmation.', detail: 'The sweep IS the setup. Price sweeps the low, takes the stops, then the institution has filled their buy order and price goes up.' }], quiz: [{ q: 'Why do institutions create stop hunts?', opts: ['To make retail traders angry', 'To access the liquidity pool from retail stop losses', 'Because they can\'t control price', 'It\'s random'], ans: 1, explain: 'Retail stops = liquidity. Institutions need that liquidity to fill their large position entries.' }, { q: 'Equal highs and equal lows on a chart represent...', opts: ['Strong support/resistance', 'Liquidity pools — likely targets for institutions', 'Irrelevant price levels', 'Breakout zones only'], ans: 1, explain: 'Multiple tests of the same level = obvious stop placement. Institutions target these liquidity pools.' }, { q: 'After a liquidity sweep you should...', opts: ['Follow the sweep direction', 'Wait for confirmation and enter the opposite direction', 'Stop trading that day', 'Increase your position size'], ans: 1, explain: 'Post-sweep, institutions have filled their orders. The real move begins in the opposite direction.' }] },
      { id: 'smc-3', title: 'Order Blocks', xp: 40, slides: [{ buddy: '🌟', text: 'An Order Block (OB) is the last candle before a significant impulsive move. This is where institutions placed their orders.', detail: 'When price returns to an order block, institutions defend that level — creating a high-probability entry zone.' }, { buddy: '🤔', text: 'Bullish OB = the last bearish candle before a strong bullish move up. When price retraces to it, look for longs.', detail: 'Bearish OB = the last bullish candle before a strong bearish move down. When price retraces to it, look for shorts.' }, { buddy: '😉', text: 'The best order blocks are on higher timeframes (H4, D1) and haven\'t been revisited yet. First touch = highest probability.', detail: 'Once an OB has been visited and held, it becomes a reliable reference for future trades too.' }], quiz: [{ q: 'An Order Block is...', opts: ['Any support level', 'The last candle before a significant impulsive move', 'A type of chart pattern', 'A moving average zone'], ans: 1, explain: 'OB = the final candle before institutional momentum. It marks where their orders were placed.' }, { q: 'A Bullish Order Block forms from...', opts: ['The last bullish candle before a drop', 'The last bearish candle before a strong rally', 'A doji candle', 'Any random candle'], ans: 1, explain: 'Bullish OB = last bearish candle before bulls take over. Institutions buy there — and defend it on retests.' }, { q: 'When is an Order Block highest probability?', opts: ['After being tested 5 times', 'On the first retest, especially on H4/D1', 'Only on M1 charts', 'When price is far away from it'], ans: 1, explain: 'First touch = fresh institutional interest. Higher timeframe OBs carry more weight than lower ones.' }] },
      { id: 'smc-4', title: 'Fair Value Gaps', xp: 35, slides: [{ buddy: '🌟', text: 'A Fair Value Gap (FVG) is a 3-candle pattern where the middle candle moves so fast that it creates a gap between candle 1\'s wick and candle 3\'s wick.', detail: 'This gap represents inefficiency — price moved too fast and left an unfilled area. Markets tend to return to fill these gaps.' }, { buddy: '🤔', text: 'Bullish FVG = gap between candle 1\'s high and candle 3\'s low after a sharp move up. Price often pulls back to fill it before continuing.', detail: 'These become premium entry zones — you\'re entering at the "fair value" of the move with the trend.' }, { buddy: '😉', text: 'Combine FVGs with Order Blocks for the highest probability setups. OB + FVG overlap = institutional confluence zone.', detail: 'When an order block and a fair value gap share the same price zone, that\'s where the institutions are most interested.' }], quiz: [{ q: 'A Fair Value Gap (FVG) represents...', opts: ['A completed price move', 'Price inefficiency — an area price moved through too fast', 'A type of candlestick', 'A support level only'], ans: 1, explain: 'FVG = inefficiency left by fast institutional moves. Markets often return to these areas to rebalance.' }, { q: 'A Bullish FVG is found between...', opts: ['Two bearish candles', 'Candle 1\'s high and candle 3\'s low after upward movement', 'Only on daily charts', 'Moving averages'], ans: 1, explain: 'Bullish FVG = the gap left between the tops and bottoms of candles surrounding a fast bullish move.' }, { q: 'Highest probability SMC entry zone is...', opts: ['Random price', 'Where an Order Block and FVG overlap', 'Only at round numbers', 'After 10 candle confirmation'], ans: 1, explain: 'OB + FVG confluence = maximum institutional interest. Two reasons to enter beats one every time.' }] },
    ],
  },
  {
    id: 'funded', title: 'Funded Account Mastery', icon: '💰', color: '#FFD900', desc: 'Pass your challenge and keep your account', premium: true,
    lessons: [
      { id: 'fund-1', title: 'Understanding Funded Accounts', xp: 25, slides: [{ buddy: '🌟', text: 'A funded account (prop firm) gives you capital to trade with. You keep 70-90% of profits. But you must follow strict rules.', detail: 'Firms like FTMO, MyForexFunds, The Funded Trader give you $10k-$200k to trade. Pass a challenge first, then trade their money.' }, { buddy: '🤔', text: 'Most challenges have: a profit target (8-10%), a max daily loss (4-5%), and a max total drawdown (8-10%).', detail: 'Break ANY of these rules and you fail the challenge immediately. They\'re non-negotiable.' }, { buddy: '😉', text: 'The challenge is a test of discipline, not skill. Your job isn\'t to get rich — it\'s to prove you can follow rules consistently.', detail: 'Traders fail challenges not because they can\'t trade, but because they break the rules under pressure.' }], quiz: [{ q: 'What is a prop firm funded account?', opts: ['Your own personal account', 'A firm gives you capital to trade, you keep most profits', 'A demo account', 'A savings account'], ans: 1, explain: 'Prop firms fund traders with their capital. Traders keep 70-90% of profits but must follow strict rules.' }, { q: 'Most funded account challenges require...', opts: ['No rules at all', 'A profit target within max daily loss and drawdown limits', 'Only winning trades', 'Trading 8 hours a day'], ans: 1, explain: 'The three pillars: hit profit target while staying within daily loss and total drawdown limits.' }, { q: 'Most traders fail funded challenges because...', opts: ['They can\'t trade', 'They break the rules under pressure', 'The rules are impossible', 'They trade the wrong pairs'], ans: 1, explain: 'The challenge is a discipline test. Most failed accounts break rules, not trading strategies.' }] },
      { id: 'fund-2', title: 'Managing Daily Drawdown', xp: 35, slides: [{ buddy: '😤', text: 'The daily loss limit (usually 4-5%) is the hardest rule to follow because one bad day can end everything.', detail: 'If your account is $10k with a 5% daily limit, you can only lose $500 in one day. Hit that and you fail — game over.' }, { buddy: '🤔', text: 'The solution: set a personal daily stop loss at 2-3% — HALF of the allowed limit. This gives you a buffer and forces discipline.', detail: 'If you hit your personal daily stop, close the platform and walk away. Tomorrow is another day.' }, { buddy: '😊', text: 'Think of the daily limit as sacred. The moment you start thinking "I\'ll make it back this session" you\'ve already lost mentally.', detail: 'Preservation of the account IS the goal during the challenge. Profits come from consistent small wins, not chasing losses.' }], quiz: [{ q: 'Your $10k funded account has a 5% daily loss limit. You\'ve lost $480. You should...', opts: ['Take one more trade to try to recover', 'Stop trading for the day — you\'re near your limit', 'Double your lot size', 'Ignore the limit'], ans: 1, explain: '$480 of $500 daily limit used. Stop. The risk of one more loss failing the challenge is not worth it.' }, { q: 'Setting a personal daily stop at half the allowed limit helps because...', opts: ['It means you trade less', 'It gives you a buffer and protects from rules breach', 'Firms prefer it', 'It increases profits'], ans: 1, explain: 'Personal stop at 2-3% means you\'ll never accidentally breach the 5% firm limit. Safety buffer.' }, { q: 'On a funded challenge, preservation of capital means...', opts: ['Never taking any risk', 'Protecting your account is the priority — profits follow consistency', 'Only trading 1 pair', 'Never losing a trade'], ans: 1, explain: 'Consistent small wins beat boom-bust trading every time on a funded challenge.' }] },
      { id: 'fund-3', title: 'Passing the Challenge', xp: 40, slides: [{ buddy: '🌟', text: 'The best challenge strategy: aim for 0.5-1% profit per day. At that rate, a 10% target takes 10-20 trading days. Safe and consistent.', detail: 'Don\'t try to smash the target in 3 days. Slow and steady wins the funded account race.' }, { buddy: '🤔', text: 'Only take A+ setups during a challenge. If the setup isn\'t perfect, skip it. You don\'t need to trade every day.', detail: 'You only need a handful of great trades to pass. Missing a mediocre setup costs nothing. Losing on it can cost everything.' }, { buddy: '😉', text: 'Keep a journal during your challenge. Log every trade, every emotion, every rule check. This makes you accountable to yourself.', detail: 'Traders who journal their challenges have significantly higher pass rates. It forces conscious decision-making.' }], quiz: [{ q: 'Best daily profit target during a funded challenge?', opts: ['5-10% per day', '0.5-1% per day', 'No target', 'Must hit target every day'], ans: 1, explain: '0.5-1% daily is sustainable, safe, and achievable. Greedy targets lead to rule breaches.' }, { q: 'During a funded challenge you should...', opts: ['Trade every day regardless', 'Only take A+ setups — skip anything mediocre', 'Trade as many pairs as possible', 'Avoid using stop losses'], ans: 1, explain: 'Quality over quantity. One great trade is worth more than 10 mediocre ones during a challenge.' }, { q: 'Journalling during a challenge helps because...', opts: ['It wastes time', 'It forces conscious decision-making and accountability', 'Firms require it', 'It improves your charts'], ans: 1, explain: 'Journalling makes every trade decision conscious and deliberate — the opposite of emotional trading.' }] },
    ],
  },
  {
    id: 'advanced-gold', title: 'Advanced Gold Strategies', icon: '⭐', color: '#FF9600', desc: 'Elite XAU/USD techniques for consistent profits', premium: true,
    lessons: [
      { id: 'ag-1', title: 'Gold\'s Weekly Bias', xp: 35, slides: [{ buddy: '🌟', text: 'Every week, gold sets a directional bias early in the week (usually Monday-Tuesday). Identifying this early gives you the edge for the rest of the week.', detail: 'Institutions set their weekly positions early. Once the weekly direction is established, most of the week\'s move follows.' }, { buddy: '🤔', text: 'Look at Friday\'s close vs the previous Friday\'s close. Did gold close higher or lower? This often predicts the following week\'s lean.', detail: 'Weekly momentum is a powerful filter. Combine it with your D1 analysis for a strong directional bias.' }, { buddy: '😉', text: 'Trade in the direction of the weekly bias on M5/M15. You have the weekly, daily, and intraday all agreeing = maximum confluence.', detail: 'When weekly, daily, and intraday direction all agree, you\'re trading with the full weight of institutional flow behind you.' }], quiz: [{ q: 'Gold\'s weekly bias is typically established...', opts: ['Friday afternoon', 'Monday to Tuesday', 'Wednesday only', 'Randomly throughout the week'], ans: 1, explain: 'Institutions set weekly positions early in the week. Monday-Tuesday price action often defines the weekly direction.' }, { q: 'To find weekly momentum you compare...', opts: ['Monday open to Friday close', 'This Friday\'s close to last Friday\'s close', 'Only yesterday\'s candle', 'Random price points'], ans: 1, explain: 'Weekly close vs previous weekly close gives you the weekly momentum direction — a powerful bias filter.' }, { q: 'Maximum confluence on a gold trade occurs when...', opts: ['Only M5 agrees', 'Weekly, daily, and intraday all point the same direction', 'Two indicators agree', 'Price is near a round number only'], ans: 1, explain: 'All timeframes agreeing = full institutional alignment. These are the highest-probability trades available.' }] },
      { id: 'ag-2', title: 'Asia Session Gold Setups', xp: 40, slides: [{ buddy: '🤔', text: 'The Asia session (11pm-8am GMT) is low volume for gold. But it creates the range that London and New York will trade out of.', detail: 'Asia consolidation = the spring being coiled. When London opens, that range gets broken — usually in the direction of the weekly bias.' }, { buddy: '🌟', text: 'The Asia High and Asia Low are key levels. London often fakes one side first (stop hunt), then breaks the other side for the real move.', detail: 'Mark your Asia high and Asia low before London opens. One of them will likely be swept in the first 30-60 minutes of London.' }, { buddy: '😉', text: 'Strategy: wait for London to sweep the Asia high or low (stop hunt), then enter in the opposite direction for the London session move.', detail: 'This is one of the most consistent setups on gold. The stop hunt + London session breakout gives you a clean entry and clear invalidation.' }], quiz: [{ q: 'What does the Asia session create for gold?', opts: ['The biggest moves of the day', 'A consolidation range that London will trade out of', 'Random choppy price action only', 'The weekly direction'], ans: 1, explain: 'Asia = coiling. Low volume creates a range. London breaks that range — usually in the weekly bias direction.' }, { q: 'What typically happens to the Asia High or Low at London open?', opts: ['Price ignores it', 'One side gets swept (stop hunted) before the real move', 'Both get broken simultaneously', 'Price stays inside the range'], ans: 1, explain: 'London often sweeps one side of the Asia range first to collect stops, then moves powerfully in the opposite direction.' }, { q: 'The Asia sweep strategy entry is...', opts: ['Enter when Asia range breaks', 'Wait for sweep of Asia high/low then enter opposite direction', 'Enter at Asia open', 'Trade both directions simultaneously'], ans: 1, explain: 'Sweep = stop hunt completed. Enter opposite direction. Clear entry, clear invalidation (above/below the sweep candle).' }] },
      { id: 'ag-3', title: 'Gold & Dollar Correlation Trading', xp: 35, slides: [{ buddy: '🌟', text: 'Gold and DXY (US Dollar Index) have a near-perfect inverse correlation. When DXY pumps, gold dumps — and vice versa.', detail: 'This gives you a second confirmation tool. Before entering a gold long, check if DXY is showing bearish signals too.' }, { buddy: '🤔', text: 'Add DXY to your charts as a second window. When gold is at a key level AND DXY shows rejection from resistance, that\'s a powerful buy signal on gold.', detail: 'Two correlated assets both confirming a direction = double-filtered signal. Much higher probability than gold alone.' }, { buddy: '😉', text: 'Watch for divergence too: if gold is making new highs but DXY isn\'t making new lows, the move may be weakening.', detail: 'Correlation divergence is an early warning of trend exhaustion. Use it to tighten stops or take partial profits.' }], quiz: [{ q: 'Gold and DXY have a...', opts: ['Direct positive correlation', 'Near-perfect inverse correlation', 'No relationship', 'Weekly correlation only'], ans: 1, explain: 'Gold and USD are inversely correlated. Strong dollar = weak gold. Weak dollar = strong gold. Almost always.' }, { q: 'Best gold long setup using DXY correlation?', opts: ['Gold at support only', 'Gold at key level + DXY showing rejection from resistance', 'DXY going up', 'Ignore DXY always'], ans: 1, explain: 'Both assets confirming the same direction = double-filtered signal and highest probability long setup.' }, { q: 'Gold making new highs but DXY not making new lows signals...', opts: ['Strong buy', 'Potential trend exhaustion — tighten stops', 'Add more longs', 'Ignore it'], ans: 1, explain: 'Correlation divergence = warning sign. The move may be losing steam. Protect profits.' }] },
    ],
  },
  {
    id: 'trading-plan', title: 'Building a Trading Plan', icon: '📋', color: '#1CB0F6', desc: 'Create the system that makes you consistently profitable', premium: true,
    lessons: [
      { id: 'plan-1', title: 'Why You Need a Plan', xp: 25, slides: [{ buddy: '🌟', text: 'A trading plan is your rulebook. It removes emotion from decisions because every scenario is already accounted for.', detail: 'Without a plan, every trade is a new emotional decision. With a plan, you just execute what\'s already been decided.' }, { buddy: '🤔', text: 'Your plan should cover: what you trade, when you trade, how you enter, where your stop goes, and when you exit.', detail: 'If any of these 5 things are undefined, you\'re winging it. Winging it doesn\'t scale to consistent profitability.' }, { buddy: '😉', text: 'The best plans are simple. One pair, one timeframe, one setup. Master that before adding complexity.', detail: 'Complexity is the enemy of consistency. The simpler your rules, the easier they are to follow under pressure.' }], quiz: [{ q: 'A trading plan removes...', opts: ['All losses', 'Emotion from trade decisions — every scenario is pre-planned', 'The need for analysis', 'Risk entirely'], ans: 1, explain: 'When your rules are pre-decided, you execute — you don\'t feel. That\'s the power of a trading plan.' }, { q: 'Your trading plan must define...', opts: ['Only your entry rules', 'What you trade, when, how you enter, stop placement, and exit rules', 'Only your profit target', 'Just your timeframe'], ans: 1, explain: 'All 5 elements must be defined. Missing any one creates a gap where emotion can enter.' }, { q: 'The best trading plans are...', opts: ['Extremely complex with many rules', 'Simple — one pair, one timeframe, one setup', 'Changed every week', 'Based on feelings'], ans: 1, explain: 'Simplicity = consistency. Complex plans break down under pressure. Simple plans get followed.' }] },
      { id: 'plan-2', title: 'Defining Your Edge', xp: 30, slides: [{ buddy: '🌟', text: 'Your edge is the specific repeatable setup that gives you a statistical advantage over time. Without an edge, you\'re gambling.', detail: 'An edge doesn\'t mean you win every trade. It means if you take this setup 100 times, you make money overall.' }, { buddy: '🤔', text: 'To find your edge: backtest. Go through past charts and manually count how your setup performed. What\'s the win rate? What\'s the average R:R?', detail: 'If your setup wins 45% of the time with 1:2 R:R, that\'s profitable. Math beats feelings every time.' }, { buddy: '😉', text: 'Once you have an edge, protect it. Don\'t deviate. Don\'t "improve" it every week. Give it time to play out over at least 50-100 trades.', detail: 'Changing strategy after 5 losses is how traders never find out if their edge actually works. Patience is part of the edge.' }], quiz: [{ q: 'A trading edge means...', opts: ['Always winning', 'A setup that is statistically profitable over many trades', 'Trading with the trend only', 'Using the best indicators'], ans: 1, explain: 'Edge = statistical advantage. You won\'t win every trade, but over 100 trades you come out ahead.' }, { q: 'How do you verify you have an edge?', opts: ['Gut feeling', 'Backtesting your setup over historical charts', 'Asking other traders', 'One week of trading'], ans: 1, explain: 'Backtest = manual testing of your setup on past charts. Count wins, losses, average R:R. Math confirms the edge.' }, { q: 'After finding an edge you should...', opts: ['Change it immediately if you have 3 losses', 'Protect it — don\'t deviate, give it 50-100 trades to prove itself', 'Share it publicly', 'Add more rules to it'], ans: 1, explain: 'Edges need time to play out. Changing after 5 losses means you\'ll never know if your system works.' }] },
      { id: 'plan-3', title: 'Your Complete Trading Plan', xp: 40, slides: [{ buddy: '🌟', text: 'Let\'s build your actual plan. Start with: Instrument (XAU/USD), Timeframes (D1 bias, H4 structure, M15 entry), Session (London-NY overlap).', detail: 'These three decisions alone narrow your focus enormously. You\'re not watching 20 pairs on 10 timeframes anymore.' }, { buddy: '🤔', text: 'Entry criteria: D1 trend must be established + price at H4 structure level + M15 shows rejection pattern (pin bar, engulfing, etc).', detail: 'All three must align. If only two are present, no trade. This filters out 80% of marginal setups.' }, { buddy: '😉', text: 'Risk management: 1% risk per trade, minimum 1:2 R:R, max 2 trades per day, stop trading after 2 losses in a row.', detail: 'These four risk rules are non-negotiable. Write them on a sticky note next to your screen. They protect your account on bad days.' }], quiz: [{ q: 'A complete plan entry requires...', opts: ['Just a good feeling', 'All three timeframes aligned: D1 trend + H4 level + M15 pattern', 'Only one signal', 'Just a moving average cross'], ans: 1, explain: 'Three-timeframe alignment = maximum confluence. All three must agree or there\'s no trade.' }, { q: 'Stopping after 2 losses in a row is a rule because...', opts: ['It\'s bad luck after 2 losses', 'It prevents emotional revenge trading from compounding bad days', 'You only get 2 losses per day by law', 'It\'s a prop firm rule'], ans: 1, explain: 'Two losses often trigger emotional responses. Stopping protects you from a bad day becoming a disaster.' }, { q: 'Writing your trading rules on paper/sticky note helps because...', opts: ['It looks professional', 'It makes rules physical and harder to ignore in emotional moments', 'Firms require it', 'It improves your memory'], ans: 1, explain: 'Physical rules are harder to ignore than ones in your head. Seeing them prevents rule-breaking in hot moments.' }] },
    ],
  },
  {
    id: 'advanced-psychology', title: 'Advanced Psychology', icon: '🧠', color: '#FF4B4B',
    desc: 'Elite mental game — the edge most traders never develop', premium: true,
    lessons: [
      { id: 'ap-1', title: 'The Trader\'s Identity', xp: 35, slides: [{ buddy: '🌟', text: 'Most traders fail not because of bad strategies but because of who they believe themselves to be. Your identity shapes every trading decision you make.', detail: 'If you believe "I\'m an impulsive person," you\'ll trade impulsively. If you believe "I\'m a disciplined trader," your actions follow. Identity is the foundation.' }, { buddy: '🤔', text: 'The shift: stop thinking "I\'m trying to be disciplined" and start thinking "I am a disciplined trader." Behaviour follows identity, not the other way around.', detail: 'Every time you follow your rules, you vote for the identity of a disciplined trader. Every time you break them, you vote against it.' }, { buddy: '😉', text: 'Build rituals that reinforce your trading identity: a pre-session routine, a trading journal review, a checklist before every trade. Professionals have systems. Amateurs have moods.', detail: 'The routine isn\'t just practical preparation — it\'s identity reinforcement. You\'re telling yourself who you are through your actions.' }], quiz: [{ q: 'Most trader failures stem from...', opts: ['Bad strategies', 'Who they believe themselves to be — their identity', 'Bad luck', 'Wrong trading platform'], ans: 1, explain: 'Identity drives behaviour. A trader who identifies as disciplined acts differently than one who identifies as impulsive.' }, { q: 'The most effective way to become disciplined is...', opts: ['Trying harder each trade', 'Adopting the identity of a disciplined trader — behaviour follows belief', 'Punishing yourself for mistakes', 'Only trading winning setups'], ans: 1, explain: 'Identity first, behaviour second. "I AM a disciplined trader" is more powerful than "I\'m TRYING to be disciplined."' }, { q: 'Pre-session trading rituals are valuable because...', opts: ['They waste time productively', 'They reinforce your professional trading identity and prepare your mindset', 'Brokers recommend them', 'They guarantee profitable sessions'], ans: 1, explain: 'Rituals are identity statements. Each routine action says "I am a professional trader" — conditioning your mindset.' }] },
      { id: 'ap-2', title: 'Handling Losses Professionally', xp: 40, slides: [{ buddy: '😤', text: 'Your relationship with losing defines your ceiling as a trader. Traders who can\'t accept losses never reach their potential. Losses are the cost of doing business.', detail: 'Every professional trader loses. Michael Marcus, Paul Tudor Jones, George Soros — all have legendary losing streaks on record. The key is what comes next.' }, { buddy: '🤔', text: 'The two wrong responses to a loss: (1) Pretend it didn\'t matter — you\'ll repeat the mistake. (2) Beat yourself up — you\'ll trade scared next time. The right response: extract the lesson and move on.', detail: 'After a loss, ask three questions: Did I follow my rules? Was the analysis logical given what I knew? What can I learn? Then close the journal and clear your mind.' }, { buddy: '😊', text: 'Normalise losses by thinking in probabilities. Your edge wins 55% of the time. That means 45% of trades lose. Expect losses — they\'re part of the system working correctly.', detail: 'When you truly understand probability, a loss doesn\'t feel like failure — it feels like one of the 45% that were always going to lose. Detachment is power.' }], quiz: [{ q: 'The right response to a loss is...', opts: ['Immediately enter a new trade to make it back', 'Beat yourself up for being wrong', 'Extract the lesson, answer three questions, then move on', 'Quit trading for the week'], ans: 2, explain: 'Review → learn → release. Don\'t dwell (leads to fear) and don\'t ignore (leads to repetition). Deliberate processing.' }, { q: 'If your strategy wins 55% of the time, you should expect...', opts: ['To win every trade with the right mindset', '45% of trades to lose — that\'s the system working', 'To improve win rate to 90% over time', 'That something is wrong with your strategy'], ans: 1, explain: 'Probability-based thinking = freedom. 45% losses aren\'t failures — they\'re the expected and accepted cost of the edge.' }, { q: 'Professional traders handle losses differently because...', opts: ['They never lose', 'They think in probabilities and detach from individual trade outcomes', 'They have better strategies', 'They trade with house money'], ans: 1, explain: 'Detachment from individual outcomes + attachment to process = professional mindset. One loss means nothing across 1000 trades.' }] },
      { id: 'ap-3', title: 'Flow State Trading', xp: 35, slides: [{ buddy: '🌟', text: 'Flow state is when you\'re fully immersed in trading — completely present, not second-guessing, just executing. Your best trades happen in flow. Your worst happen in anxiety or boredom.', detail: 'Psychologist Mihaly Csikszentmihalyi defined flow as optimal experience. It requires the challenge to match your skill — not too easy, not too hard.' }, { buddy: '🤔', text: 'Trading anxiety kills performance. Anxiety about losing, anxiety about missing moves, anxiety about being wrong. The antidote: process focus. Judge yourself ONLY on execution, not outcome.', detail: 'Before each session: "My only job today is to follow my rules perfectly. The market controls outcomes. I control process." This reframe reduces anxiety significantly.' }, { buddy: '😉', text: 'To access flow: eliminate distractions (phone away, notifications off), have clear rules so decisions feel automatic, and trade at a size where losses don\'t cause physical stress.', detail: 'If you feel sick when in a losing trade, your size is too big. Trade down until losses feel like information, not emergencies.' }], quiz: [{ q: 'Flow state in trading means...', opts: ['Making the most trades possible', 'Being fully present and executing automatically — your best trading state', 'Trading on autopilot without analysis', 'Ignoring risk management'], ans: 1, explain: 'Flow = optimal performance. Present, automatic, unforced. The state where your training and rules execute without interference.' }, { q: 'The best antidote to trading anxiety is...', opts: ['Trading bigger to overcome fear', 'Process focus — judging yourself only on rule execution, not outcomes', 'Taking a break forever', 'Only trading when markets are quiet'], ans: 1, explain: 'Outcome focus creates anxiety (outcomes are uncontrollable). Process focus reduces it (execution is controllable).' }, { q: 'If losing trades cause you physical stress (sick feeling), you should...', opts: ['Push through the discomfort', 'Reduce position size until losses feel like information, not emergencies', 'Stop trading permanently', 'Double size to become desensitised'], ans: 1, explain: 'Physical stress = size too large for your psychology. Trade down until you can think clearly in a loss. Clarity over size.' }] },
      { id: 'ap-4', title: 'Building a Performance Mindset', xp: 40, slides: [{ buddy: '🌟', text: 'Elite traders treat trading like athletes treat sport: structured preparation, deliberate practice, performance review, and constant improvement. Amateur traders just trade.', detail: 'Set a performance review every week. Not just P&L — rule adherence, emotional triggers, missed setups, quality of decisions. Treat trading as a craft.' }, { buddy: '🤔', text: 'Deliberate practice means working on your weaknesses, not just doing what feels comfortable. If you struggle with patience, create specific patience challenges. If you over-trade, set maximum daily trades and track compliance.', detail: 'The traders who improve fastest are ruthlessly honest about their weaknesses and systematically work to eliminate them. Self-awareness is a superpower.' }, { buddy: '😊', text: 'The long game: trading mastery takes years. The traders who make it are the ones who love the process enough to keep showing up during the hard periods — the losing streaks, the drawdowns, the confusion.', detail: 'Every great trader has a story of almost quitting. The difference between them and those who did quit? They found meaning in the journey, not just the destination.' }], quiz: [{ q: 'Elite traders treat trading like...', opts: ['A hobby — casual and relaxed', 'A sport — structured preparation, review, and constant improvement', 'A gambling game — all about luck', 'A passive income — set and forget'], ans: 1, explain: 'Performance mindset = professional approach. Preparation, execution, review, improvement. The sports psychology framework works perfectly.' }, { q: 'Deliberate practice in trading means...', opts: ['Trading as much as possible', 'Working specifically on identified weaknesses with intentional focus', 'Only trading your best setups', 'Reading more trading books'], ans: 1, explain: 'Deliberate practice = targeted improvement. Identify specific weaknesses, create specific challenges, track specific metrics.' }, { q: 'The traders who ultimately succeed are those who...', opts: ['Have the best strategies from day one', 'Love the process enough to persist through inevitable hard periods', 'Never experience losing streaks', 'Start with the most capital'], ans: 1, explain: 'Process love > outcome love. Hard periods are guaranteed. Those who find meaning in growth persist. Those chasing only money often don\'t.' }] },
    ],
  },
  {
    id: 'scalping', title: 'Scalping Mastery', icon: '⚡', color: '#FF4B4B',
    desc: 'Fast trades, quick profits — the high-intensity style', premium: true,
    lessons: [
      { id: 'sc-1', title: 'What Is Scalping?', xp: 30, slides: [{ buddy: '🌟', text: 'Scalping is the fastest trading style — holding trades for seconds to minutes, targeting 5-20 pip moves. High frequency, small profits that add up.', detail: 'A scalper might take 10-30 trades per day. The goal isn\'t big wins — it\'s consistent small wins that compound.' }, { buddy: '🤔', text: 'Scalping requires: ultra-fast execution, tight spreads (choose a good broker), constant screen attention, and iron discipline. It\'s the most mentally demanding style.', detail: 'Not suitable for everyone. If you can\'t sit at screens for hours, react instantly, and control emotions under pressure — scalping will hurt you.' }, { buddy: '😉', text: 'The M1 and M5 are the scalper\'s home. Setups form and resolve in minutes. Your analysis must be fast, your decisions instant, your execution flawless.', detail: 'Pre-mark your key levels before the session. Know your bias. Then just wait for price to come to your levels and react.' }], quiz: [{ q: 'Scalping involves holding trades for...', opts: ['Days to weeks', 'Hours', 'Seconds to minutes', 'Monthly periods'], ans: 2, explain: 'Scalpers hold for seconds to minutes, targeting tiny moves repeated many times throughout the session.' }, { q: 'Scalping is most mentally demanding because...', opts: ['It requires the most capital', 'Constant attention, instant decisions, and emotional control under pressure', 'The spreads are highest', 'Brokers make it difficult'], ans: 1, explain: 'Fast decisions under financial pressure for hours = extreme mental load. Most traders can\'t sustain this long-term.' }, { q: 'Best timeframes for scalping?', opts: ['D1 and W1', 'H4 and H1', 'M1 and M5', 'Monthly charts'], ans: 2, explain: 'M1 and M5 give scalpers the fast price action they need. Higher timeframes for bias, M1/M5 for entry.' }] },
      { id: 'sc-2', title: 'Scalping Gold Specifically', xp: 35, slides: [{ buddy: '😤', text: 'Scalping gold is one of the hardest things in trading. XAU/USD has a wide spread (often $1-3), moves fast, and stop hunts aggressively. Most gold scalpers lose.', detail: 'The spread on gold kills small profit targets. If your target is $5 and spread is $2, you\'re giving away 40% before you start. Factor this.' }, { buddy: '🤔', text: 'Viable gold scalping requires: choosing spreads below $1 (some brokers), targeting minimum 15-20 pip moves to make spread worthwhile, and only scalping during high-volume London-NY overlap.', detail: 'Scalping gold in slow Asian session = spread eating your profits. High volume hours = tighter effective spreads + better fills.' }, { buddy: '😊', text: 'The most reliable gold scalping setup: wait for London open, identify the session high/low, wait for a pullback to MA9 with a bullish trigger, enter with 10-15 pip stop targeting 25-30 pips.', detail: 'This gives 1:2+ R:R even after spread. Simple, repeatable, and only valid when the macro/session conditions align.' }], quiz: [{ q: 'Why is gold difficult to scalp?', opts: ['It moves too slowly', 'Wide spread, aggressive stop hunts, fast moves make small profit targets hard to hit', 'It\'s not allowed by brokers', 'Only works at night'], ans: 1, explain: 'Gold\'s spread ($1-3) eats into small scalp targets. Plus, stop hunts take out tight stops frequently.' }, { q: 'Best time to scalp gold?', opts: ['Asian session for quiet conditions', 'London-NY overlap for tight spreads and high volume', 'Sunday open', 'Any time is equal'], ans: 1, explain: 'High volume = tighter effective spreads + better fills. London-NY overlap is the gold scalper\'s window.' }, { q: 'Minimum target for a gold scalp to overcome the spread?', opts: ['3-5 pips', '8-10 pips', '15-20 pips minimum', '50+ pips always'], ans: 2, explain: 'With a $1-2 spread, targeting 15-20 pips (roughly 15-20 USD per lot) makes the spread a smaller percentage of profit.' }] },
      { id: 'sc-3', title: 'Scalping Psychology', xp: 35, slides: [{ buddy: '🤔', text: 'Scalping is a psychological gauntlet. Multiple losses in quick succession trigger revenge trading. Quick wins create overconfidence. Both destroy accounts.', detail: 'A good scalping session: 15 trades, 10 wins, 5 losses, net +30 pips. A bad session: 3 losses in a row, revenge trade, break the rules, account takes a hit.' }, { buddy: '😤', text: 'The scalper\'s discipline rules: maximum 20 trades per day, stop after 3 consecutive losses, never increase lot size after a loss, take the same size every trade.', detail: 'These aren\'t optional guidelines. They\'re survival rules. Scalping without them = blown account, guaranteed.' }, { buddy: '😊', text: 'The best scalpers treat each trade completely independently — no emotions from the last trade, no size-up on the next. Mechanical, systematic, unemotional. Every trade is trade #1.', detail: 'Easier said than done. Build this with low-stakes practice first. Scale up only when you can genuinely ignore the last trade\'s result.' }], quiz: [{ q: 'After 3 consecutive losses scalping, you should...', opts: ['Immediately try to recover with a bigger trade', 'Stop for the session — the rule protects you from a bad spiral', 'Switch to a different pair', 'Take 10 more trades to find a winner'], ans: 1, explain: '3 losses in a row often signals bad conditions or emotional state. Stopping is the professional move.' }, { q: 'Scalping with consistent lot sizes means...', opts: ['Slower progress', 'Removing a major variable — position sizing stays mechanical and emotional', 'Missing bigger opportunities', 'Brokers prefer it'], ans: 1, explain: 'Consistent sizing removes the temptation to "make it back" with a bigger trade after a loss. Discipline.' }, { q: 'The ideal scalping mindset treats each trade...', opts: ['As part of a long winning streak to maintain', 'Completely independently — no emotional carryover from previous trades', 'As a revenge opportunity if the last lost', 'As a chance to make up for yesterday\'s losses'], ans: 1, explain: 'Each trade is independent. Past results are irrelevant to the current setup. Mechanical execution, zero emotional carryover.' }] },
      { id: 'sc-4', title: 'Scalping vs Day Trading', xp: 30, slides: [{ buddy: '🌟', text: 'Scalping: 10-30 trades/day, 5-20 pip targets, seconds to minutes. Day trading: 1-5 trades/day, 30-100+ pip targets, minutes to hours. Both valid — choose based on personality.', detail: 'Neither is objectively better. Scalping suits hyperactive analytical minds. Day trading suits patient strategic thinkers.' }, { buddy: '🤔', text: 'Scalping advantages: more opportunities, quicker feedback, smaller exposure per trade. Disadvantages: spread costs add up, mentally exhausting, harder to maintain consistency.', detail: 'Scalping transaction costs (spread × 20 trades/day) are significant. Your edge must be large enough to overcome this consistently.' }, { buddy: '😉', text: 'Recommendation for new traders: learn day trading first. Master reading price action, managing emotions, and following rules. Then add scalping if personality suits it.', detail: 'Scalping requires all the skills of day trading, plus faster execution and higher mental resilience. It\'s an advanced style, not a beginner shortcut.' }], quiz: [{ q: 'Compared to day trading, scalping has...', opts: ['Fewer trades per day', 'More trades with smaller individual targets', 'Longer holding times', 'Less spread impact'], ans: 1, explain: 'Scalping = high frequency, small targets. Day trading = lower frequency, larger targets. Both can be profitable.' }, { q: 'A major disadvantage of scalping is...', opts: ['Too few opportunities', 'Transaction costs (spread × many trades) significantly reduce profitability', 'Too much profit', 'Only works in bull markets'], ans: 1, explain: 'Spread × 20 trades/day = significant cost. Scalpers need large win rates or big average wins to overcome this.' }, { q: 'For new traders, the recommended order is...', opts: ['Start with scalping — fastest learning', 'Learn day trading first, add scalping later if personality suits', 'Only ever swing trade', 'All styles simultaneously'], ans: 1, explain: 'Day trading builds the fundamentals. Scalping requires those fundamentals plus more. Build the base first.' }] },
    ],
  },
  {
    id: 'global-macro', title: 'Global Macro Trading', icon: '🌍', color: '#26C281',
    desc: 'Trade the biggest themes moving world markets', premium: true,
    lessons: [
      { id: 'gm-1', title: 'What Is Macro Trading?', xp: 35, slides: [{ buddy: '🌟', text: 'Global macro trading means taking positions based on big-picture economic, political, and monetary trends across multiple asset classes and countries.', detail: 'The most famous macro traders — George Soros, Stanley Druckenmiller, Ray Dalio — made fortunes identifying major economic shifts before the market priced them in.' }, { buddy: '🤔', text: 'Macro themes move slowly but powerfully. A trend like "USD strengthening cycle" can last 12-18 months. Identifying it early = massive, sustained profits.', detail: 'Macro isn\'t about predicting tomorrow\'s price. It\'s about identifying the next 6-18 month theme and positioning accordingly.' }, { buddy: '😉', text: 'Key macro drivers: interest rate differentials between countries, inflation, growth/recession cycles, geopolitical events, commodity super-cycles, debt crises.', detail: 'When you understand macro, you understand WHY markets move — not just THAT they moved. This context filters every trade you take.' }], quiz: [{ q: 'Global macro trading is based on...', opts: ['Short-term chart patterns', 'Big-picture economic, political, and monetary trends across countries', 'Only US markets', 'Daily news trading'], ans: 1, explain: 'Macro = the forest, not the trees. Big picture trends that play out over months to years, not days.' }, { q: 'A macro trend like "USD strengthening cycle" typically lasts...', opts: ['1-2 days', '1-2 weeks', '12-18 months or more', 'Exactly 6 months'], ans: 2, explain: 'Macro trends are slow but powerful. Interest rate cycles, growth cycles, and monetary policy shifts play out over quarters and years.' }, { q: 'The most famous macro traders made money by...', opts: ['Predicting daily price movements', 'Identifying major economic shifts before markets priced them in', 'Using the most advanced algorithms', 'Trading the highest leverage'], ans: 1, explain: 'Soros shorting the pound, Druckenmiller\'s currency trades — all based on early identification of macro shifts. Patience + conviction.' }] },
      { id: 'gm-2', title: 'Currency Wars & Rate Differentials', xp: 40, slides: [{ buddy: '🌟', text: 'Currency strength is driven by interest rate differentials. The country with higher rates attracts capital (better return) = stronger currency.', detail: 'If the Fed raises rates to 5% while the ECB is at 2%, capital flows to USD for the higher yield. EUR/USD falls. This is the fundamental driver of forex macro trends.' }, { buddy: '🤔', text: '"Carry trade" means borrowing in a low-rate currency and investing in a high-rate currency, pocketing the difference (the "carry").', detail: 'Japanese Yen (near-zero rates for decades) is the most popular carry trade source. Borrow JPY, buy AUD or USD for the yield. When fear spikes, these unwind violently.' }, { buddy: '😉', text: 'Carry trade unwinds are some of the most explosive moves in forex. August 2024: JPY carry trade unwound as BOJ raised rates — global stocks fell 10%+ in days.', detail: 'When carry trades unwind, traders are forced to buy back JPY and sell everything else. This creates correlated crashes across all risk assets simultaneously.' }], quiz: [{ q: 'Currency strength is primarily driven by...', opts: ['Country size', 'Interest rate differentials — higher rates attract capital', 'Gold reserves', 'Population'], ans: 1, explain: 'Higher rates = better return on capital held in that currency. Global capital flows toward the better yield.' }, { q: 'A carry trade involves...', opts: ['Trading currency pairs only', 'Borrowing low-rate currency, investing in high-rate currency for the yield difference', 'High-frequency trading strategies', 'Overnight position holding only'], ans: 1, explain: 'Borrow cheap (JPY, CHF), invest in yield (AUD, USD). Pocket the rate difference. Works until risk sentiment changes.' }, { q: 'Carry trade unwinds cause...', opts: ['Gradual market moves', 'Explosive correlated moves as positions must be closed simultaneously', 'Only JPY pairs to move', 'Central bank interventions always'], ans: 1, explain: 'Mass simultaneous unwinding = everyone buying JPY and selling risk assets at once. Correlations go to 1. Everything crashes together.' }] },
      { id: 'gm-3', title: 'Geopolitics & Commodity Markets', xp: 35, slides: [{ buddy: '🌟', text: 'Geopolitical events (wars, sanctions, elections, trade disputes) create powerful macro themes. These don\'t fit on charts — you need to read the news and think through second-order effects.', detail: 'Russia-Ukraine war → energy crisis → European inflation → ECB forced to hike → EUR/USD volatility. These cause-effect chains are the macro trader\'s analysis.' }, { buddy: '🤔', text: 'Commodity super-cycles last years: oil, gold, copper, agricultural commodities. They\'re driven by supply constraints, EM growth, and dollar cycles.', detail: 'When USD weakens and EM (emerging market) economies grow, commodity demand surges. Gold, oil, and copper rally together. This is a macro commodity super-cycle.' }, { buddy: '😉', text: 'Gold is the ultimate geopolitical and macro hedge. Wars, financial crises, inflation fears, USD weakness, central bank buying — all bullish gold. It\'s the canary in the macro coal mine.', detail: 'Central banks bought record amounts of gold in 2022-2024 as they diversified away from USD reserves. This structural buying is a years-long macro tailwind.' }], quiz: [{ q: 'Geopolitical events affect markets through...', opts: ['Direct price manipulation', 'Cause-effect chains that flow through multiple asset classes', 'Only the country involved', 'Short-term noise only'], ans: 1, explain: 'Macro thinking = tracing the second and third-order effects of geopolitical events across currencies, commodities, and bonds.' }, { q: 'A commodity super-cycle is driven by...', opts: ['Daily trading volume', 'Supply constraints + EM growth + dollar weakness — lasting years', 'Central bank announcements only', 'Monthly supply reports'], ans: 1, explain: 'Super-cycles are multi-year. Supply takes time to adjust, EM growth is slow-moving, dollar cycles last years. Patience required.' }, { q: 'Gold is the "canary in the macro coal mine" because...', opts: ['It\'s always the first to rise', 'It reacts to all macro fears: wars, inflation, USD weakness, financial instability', 'Central banks only buy gold', 'It has no industrial use'], ans: 1, explain: 'Gold reacts to virtually every macro risk simultaneously. Watch gold for early signals of broader market stress or USD weakness.' }] },
      { id: 'gm-4', title: 'Building a Macro Framework', xp: 40, slides: [{ buddy: '🌟', text: 'A macro framework means having a structured view of the current economic cycle and how it affects different assets. Update it monthly as data comes in.', detail: 'Ray Dalio\'s "All Weather" portfolio and "Economic Machine" — these are macro frameworks. You don\'t need to be that complex, but you need a structure.' }, { buddy: '🤔', text: 'The simple macro framework: (1) Where are rates going? (2) Is growth accelerating or slowing? (3) Is inflation rising or falling? Four answers, positioned in a 2×2 grid — tells you which assets to favor.', detail: 'Rising rates + falling inflation (goldilocks) = stocks win. Rising rates + rising inflation (stagflation) = gold and commodities win. Falling rates + falling growth (recession) = bonds and gold win.' }, { buddy: '😉', text: 'Apply macro to your trading: before any gold trade, check your macro framework. Is the macro backdrop bullish or bearish for gold? Trade WITH the macro, not against it.', detail: 'A perfect technical setup against the macro theme has lower probability. A good setup aligned with macro = highest conviction trade.' }], quiz: [{ q: 'A macro framework helps traders by...', opts: ['Predicting exact prices', 'Providing structured context for which assets to favor in each economic phase', 'Replacing technical analysis', 'Only useful for long-term investors'], ans: 1, explain: 'Macro framework = context layer. It filters your technical trades by whether macro supports or opposes the direction.' }, { q: 'In a "stagflation" environment (rising rates + rising inflation), which assets typically win?', opts: ['Stocks and bonds', 'Gold and commodities', 'Cash only', 'Tech stocks specifically'], ans: 1, explain: 'Stagflation = bad for stocks (high rates) and bonds (inflation). Gold and real assets that preserve purchasing power win.' }, { q: 'Applying macro to technical trading means...', opts: ['Ignoring chart patterns', 'Only taking technical setups that align with the macro backdrop', 'Trading macro events only', 'Never using indicators'], ans: 1, explain: 'Technical entry + macro alignment = highest conviction. Fighting the macro with a technical setup = lower probability.' }] },
    ],
  },
];

function getTodayQuestion() {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  return DAILY_QUESTIONS[dayOfYear % DAILY_QUESTIONS.length];
}

function FadeInView({ children, style }: any) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      {children}
    </Animated.View>
  );
}

function AnimatedCourseCard({ course, completed, onSelect, isPremium }: any) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const done = course.lessons.filter((l: any) => completed[l.id]).length;
  const total = course.lessons.length;
  const pct = Math.round((done / total) * 100);
  const isLocked = course.premium && !isPremium;
  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], marginBottom: 14 }}>
      <TouchableOpacity
        onPressIn={() => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start()}
        onPress={() => onSelect(course)}
        style={{ backgroundColor: C.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: C.border, opacity: isLocked ? 0.8 : 1 }}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <Text style={{ fontSize: 36 }}>{course.icon}</Text>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontWeight: '900', fontSize: 18, color: course.color }}>{course.title}</Text>
              {isLocked && <View style={{ backgroundColor: C.yellow + '22', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}><Text style={{ color: C.yellow, fontSize: 11, fontWeight: '800' }}>⭐ PRO</Text></View>}
            </View>
            <Text style={{ color: C.muted, fontSize: 13, marginTop: 2 }}>{course.desc}</Text>
            {isLocked ? (
              <Text style={{ color: C.yellow, fontSize: 12, marginTop: 8, fontWeight: '700' }}>🔒 First lesson free — upgrade for full access</Text>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
                <View style={{ flex: 1, backgroundColor: C.border, borderRadius: 99, height: 8 }}>
                  <View style={{ width: `${pct}%`, height: 8, backgroundColor: course.color, borderRadius: 99 }} />
                </View>
                <Text style={{ fontSize: 12, color: C.muted, fontWeight: '700' }}>{done}/{total}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

function AnimatedXPBar({ xp }: { xp: number }) {
  const level = Math.floor(xp / 100) + 1;
  const pct = xp % 100;
  const widthAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(widthAnim, { toValue: pct, duration: 800, useNativeDriver: false }).start();
  }, [pct]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
      <Text style={{ color: C.muted, fontSize: 11, fontWeight: '800' }}>LVL {level}</Text>
      <View style={{ flex: 1, backgroundColor: C.border, borderRadius: 99, height: 10 }}>
        <Animated.View style={{ width: widthAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), height: 10, backgroundColor: C.blue, borderRadius: 99 }} />
      </View>
      <Text style={{ color: C.blue, fontSize: 11, fontWeight: '800' }}>⚡{xp} XP</Text>
    </View>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 20 }, (_, i) => ({
    x: useRef(new Animated.Value(Math.random() * width)).current,
    y: useRef(new Animated.Value(-20)).current,
    color: [C.yellow, C.blue, C.green, C.purple, C.orange][i % 5],
    size: Math.random() * 8 + 6,
  }));
  useEffect(() => {
    pieces.forEach((p, i) => {
      Animated.timing(p.y, { toValue: 800, duration: 1500 + Math.random() * 1000, delay: i * 80, useNativeDriver: true }).start();
    });
  }, []);
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
      {pieces.map((p, i) => (
        <Animated.View key={i} style={{ position: 'absolute', left: p.x, width: p.size, height: p.size, borderRadius: p.size / 4, backgroundColor: p.color, transform: [{ translateY: p.y }] }} />
      ))}
    </View>
  );
}

function PulseStreak({ streak, hasFreeze }: { streak: number; hasFreeze: boolean }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.12, duration: 600, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ])).start();
  }, []);
  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }], backgroundColor: C.card, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99, borderWidth: 1, borderColor: C.border }}>
      <Text style={{ color: C.orange, fontWeight: '800', fontSize: 14 }}>🔥 {streak}{hasFreeze ? ' 🛡️' : ''}</Text>
    </Animated.View>
  );
}

function checkAchievements(newXp: number, newStreak: number, newCompleted: Record<string, boolean>, currentAchievements: Record<string, boolean>, journalCount: number, isPremium: boolean, challengeStreak: number, friendsCount: number, usedFreeze?: boolean): string[] {
  const unlocked: string[] = [];
  const check = (id: string, condition: boolean) => { if (condition && !currentAchievements[id]) unlocked.push(id); };
  check('first_lesson', Object.keys(newCompleted).length >= 1);
  check('streak_3', newStreak >= 3);
  check('streak_7', newStreak >= 7);
  check('streak_30', newStreak >= 30);
  check('xp_100', newXp >= 100);
  check('xp_500', newXp >= 500);
  check('xp_1000', newXp >= 1000);
  check('xp_2000', newXp >= 2000);
  check('first_journal', journalCount >= 1);
  check('journal_10', journalCount >= 10);
  check('journal_50', journalCount >= 50);
  check('premium', isPremium);
  check('challenge_7', challengeStreak >= 7);
  check('challenge_30', challengeStreak >= 30);
  check('streak_freeze', !!usedFreeze);
  check('first_friend', friendsCount >= 1);
  check('friends_5', friendsCount >= 5);
  check('gold_complete', ['gold-1','gold-2','gold-3','gold-4','gold-5'].every(id => newCompleted[id]));
  check('psych_complete', ['psych-1','psych-2','psych-3','psych-4'].every(id => newCompleted[id]));
  check('course_complete', COURSES.some(course => course.lessons.every(l => newCompleted[l.id])));
  const freeCourseIds = COURSES.filter(c => !c.premium).map(c => c.id);
  check('all_free_courses', freeCourseIds.every(cid => { const course = COURSES.find(c => c.id === cid); return course ? course.lessons.every(l => newCompleted[l.id]) : false; }));
  return unlocked;
}

function AchievementPopup({ achievement, onClose }: { achievement: any; onClose: () => void }) {
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  useEffect(() => { Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }).start(); }, []);
  return (
    <Modal transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 30 }}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }], backgroundColor: C.card, borderRadius: 24, padding: 32, alignItems: 'center', borderWidth: 2, borderColor: C.yellow, width: '100%' }}>
          <Text style={{ fontSize: 70 }}>{achievement.icon}</Text>
          <Text style={{ color: C.yellow, fontSize: 13, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase', marginTop: 12 }}>Achievement Unlocked!</Text>
          <Text style={{ color: C.text, fontSize: 24, fontWeight: '900', marginTop: 8, textAlign: 'center' }}>{achievement.title}</Text>
          <Text style={{ color: C.muted, fontSize: 14, marginTop: 6, textAlign: 'center' }}>{achievement.desc}</Text>
          <TouchableOpacity onPress={onClose} style={{ backgroundColor: C.yellow, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 48, marginTop: 24 }}>
            <Text style={{ color: '#0F1923', fontWeight: '900', fontSize: 16 }}>AWESOME! 🎉</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

function DailyChallengeModal({ onClose, onComplete, isPremium, lastChallengeDate, challengeStreak }: any) {
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const today = new Date().toDateString();
  const alreadyDone = lastChallengeDate === today;
  const q = getTodayQuestion();
  const correct = selected === q.ans;
  const xpReward = isPremium ? 100 : 50;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  useEffect(() => { Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start(); }, []);
  const handleAnswer = (i: number) => { if (answered) return; setSelected(i); setAnswered(true); if (i === q.ans) setShowConfetti(true); };
  const handleClaim = () => { if (correct) onComplete(xpReward); else onClose(); };
  return (
    <Modal transparent animationType="fade">
      {showConfetti && <Confetti />}
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' }}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }], backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 48, borderTopWidth: 2, borderTopColor: C.blue }}>
          {alreadyDone ? (
            <View style={{ alignItems: 'center', gap: 16, paddingVertical: 20 }}>
              <Text style={{ fontSize: 60 }}>✅</Text>
              <Text style={{ fontSize: 22, fontWeight: '900', color: C.green }}>Already completed!</Text>
              <Text style={{ color: C.muted, textAlign: 'center', fontSize: 14 }}>You've done today's challenge.{'\n'}Come back tomorrow for a new question!</Text>
              <View style={{ backgroundColor: C.card, borderRadius: 16, padding: 16, width: '100%', alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
                <Text style={{ fontSize: 32 }}>📅</Text>
                <Text style={{ color: C.blue, fontWeight: '900', fontSize: 20, marginTop: 8 }}>{challengeStreak} day streak</Text>
                <Text style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Keep it going tomorrow!</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 48, marginTop: 8 }}>
                <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>CLOSE</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ fontSize: 13, color: C.blue, fontWeight: '800', letterSpacing: 1 }}>📅 DAILY CHALLENGE</Text>
                  <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
                </View>
                <View style={{ backgroundColor: C.card, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: C.border }}>
                  <Text style={{ color: isPremium ? C.yellow : C.blue, fontWeight: '800', fontSize: 13 }}>+{xpReward} XP {isPremium ? '⭐' : ''}</Text>
                </View>
              </View>
              {challengeStreak > 0 && (
                <View style={{ backgroundColor: C.card2, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: C.border }}>
                  <Text style={{ fontSize: 22 }}>📅</Text>
                  <Text style={{ color: C.muted, fontWeight: '700', fontSize: 13 }}>Challenge streak: <Text style={{ color: C.blue, fontWeight: '900' }}>{challengeStreak} days</Text></Text>
                </View>
              )}
              <View style={{ backgroundColor: C.card, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ fontSize: 17, fontWeight: '700', color: C.text, lineHeight: 24 }}>{q.q}</Text>
              </View>
              {q.opts.map((opt: string, i: number) => {
                let bg = C.card2, border = C.border, col = C.text;
                if (answered) { if (i === q.ans) { bg = '#26C28122'; border = C.green; col = C.green; } else if (i === selected) { bg = '#FF4B4B22'; border = C.red; col = C.red; } }
                return (
                  <TouchableOpacity key={i} onPress={() => handleAnswer(i)} disabled={answered} style={{ backgroundColor: bg, borderRadius: 14, padding: 16, borderWidth: 2, borderColor: border, marginTop: 8 }}>
                    <Text style={{ color: col, fontWeight: '700', fontSize: 15 }}>{['A', 'B', 'C', 'D'][i]}. {opt}</Text>
                  </TouchableOpacity>
                );
              })}
              {answered && (
                <View style={{ backgroundColor: correct ? '#26C28118' : '#FF4B4B18', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: correct ? C.green : C.red, marginTop: 4 }}>
                  <Text style={{ fontWeight: '800', color: correct ? C.green : C.red, marginBottom: 6 }}>{correct ? `✅ Correct! +${xpReward} XP` : '❌ Not quite...'}</Text>
                  <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20 }}>{q.explain}</Text>
                  <TouchableOpacity onPress={handleClaim} style={{ backgroundColor: correct ? C.green : C.blue, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 14 }}>
                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{correct ? 'CLAIM XP 🎉' : 'OK, CLOSE'}</Text>
                  </TouchableOpacity>
                </View>
              )}
              {!answered && (<TouchableOpacity onPress={onClose} style={{ alignItems: 'center', paddingVertical: 8 }}><Text style={{ color: C.muted, fontSize: 14 }}>Skip for now</Text></TouchableOpacity>)}
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

function StreakFreezeModal({ onClose, streakFreeze, lastFreezeRefill }: any) {
  const lastRefill = new Date(lastFreezeRefill || 0);
  const daysSinceRefill = Math.floor((Date.now() - lastRefill.getTime()) / 86400000);
  const daysUntilRefill = Math.max(0, 7 - daysSinceRefill);
  return (
    <Modal transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 30 }}>
        <View style={{ backgroundColor: C.card, borderRadius: 24, padding: 28, width: '100%', borderWidth: 2, borderColor: C.blue, alignItems: 'center' }}>
          <Text style={{ fontSize: 60 }}>🛡️</Text>
          <Text style={{ fontSize: 22, fontWeight: '900', color: C.blue, marginTop: 12 }}>Streak Freeze</Text>
          <Text style={{ color: C.muted, textAlign: 'center', marginTop: 8, fontSize: 14, lineHeight: 22 }}>A streak freeze automatically protects your streak if you miss a day. You get 1 freeze per week — it refills automatically.</Text>
          <View style={{ backgroundColor: C.card2, borderRadius: 16, padding: 16, width: '100%', marginTop: 20, borderWidth: 1, borderColor: C.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: C.muted, fontWeight: '700' }}>Freezes available</Text>
              <Text style={{ color: streakFreeze > 0 ? C.blue : C.red, fontWeight: '900', fontSize: 18 }}>{streakFreeze > 0 ? '🛡️ 1' : '0'}</Text>
            </View>
            <View style={{ height: 1, backgroundColor: C.border, marginVertical: 12 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: C.muted, fontWeight: '700' }}>Next refill</Text>
              <Text style={{ color: C.text, fontWeight: '800' }}>{streakFreeze > 0 ? 'Ready ✓' : `${daysUntilRefill} days`}</Text>
            </View>
          </View>
          {streakFreeze > 0 ? (
            <Text style={{ color: C.green, fontSize: 13, marginTop: 16, textAlign: 'center', fontWeight: '700' }}>✅ Your streak is protected! If you miss a day this week, the freeze activates automatically.</Text>
          ) : (
            <Text style={{ color: C.red, fontSize: 13, marginTop: 16, textAlign: 'center', fontWeight: '700' }}>❌ No freeze available. Refills in {daysUntilRefill} days.</Text>
          )}
          <TouchableOpacity onPress={onClose} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 48, marginTop: 20 }}>
            <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>GOT IT</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function FriendsScreen({ onBack, session, username, xp, streak, isPremium }: any) {
  const [tab, setTab] = useState<'friends' | 'requests' | 'search'>('friends');
  const [friends, setFriends] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [sentRequests, setSentRequests] = useState<string[]>([]);

  const loadFriends = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const userId = session.user.id;
      const { data: friendships } = await supabase.from('friendships').select('*').or(`requester_id.eq.${userId},receiver_id.eq.${userId}`).eq('status', 'accepted');
      if (friendships) {
        const friendIds = friendships.map((f: any) => f.requester_id === userId ? f.receiver_id : f.requester_id);
        if (friendIds.length > 0) {
          const { data: friendData } = await supabase.from('users').select('id, username, xp, streak, level').in('id', friendIds);
          setFriends(friendData || []);
        } else { setFriends([]); }
      }
      const { data: pendingRequests } = await supabase.from('friendships').select('*').eq('receiver_id', userId).eq('status', 'pending');
      if (pendingRequests && pendingRequests.length > 0) {
        const requesterIds = pendingRequests.map((r: any) => r.requester_id);
        const { data: requesterData } = await supabase.from('users').select('id, username, xp, streak').in('id', requesterIds);
        const requestsWithData = pendingRequests.map((r: any) => ({ ...r, user: requesterData?.find((u: any) => u.id === r.requester_id) }));
        setRequests(requestsWithData);
      } else { setRequests([]); }
      const { data: sent } = await supabase.from('friendships').select('receiver_id').eq('requester_id', userId).eq('status', 'pending');
      setSentRequests(sent?.map((s: any) => s.receiver_id) || []);
    } catch (e) { console.log('friends load error', e); }
    setLoading(false);
  };

  useEffect(() => { loadFriends(); }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) return;
    setSearching(true);
    try {
      const { data } = await supabase.from('users').select('id, username, xp, streak').ilike('username', `%${searchQuery.trim()}%`).neq('id', session.user.id).limit(10);
      setSearchResults(data || []);
    } catch (e) { console.log('search error', e); }
    setSearching(false);
  };

  const sendFriendRequest = async (userId: string) => {
    try {
      await supabase.from('friendships').insert({ requester_id: session.user.id, receiver_id: userId, status: 'pending' });
      setSentRequests(prev => [...prev, userId]);
    } catch (e) { console.log('send request error', e); }
  };

  const acceptRequest = async (friendshipId: string, requesterId: string) => {
    try {
      await supabase.from('friendships').update({ status: 'accepted' }).eq('id', friendshipId);
      const newFriendsCount = friends.length + 1;
      await supabase.from('users').update({ friends_count: newFriendsCount }).eq('id', session.user.id);
      loadFriends();
    } catch (e) { console.log('accept error', e); }
  };

  const declineRequest = async (friendshipId: string) => {
    try {
      await supabase.from('friendships').delete().eq('id', friendshipId);
      loadFriends();
    } catch (e) { console.log('decline error', e); }
  };

  const removeFriend = async (friendId: string) => {
    try {
      const userId = session.user.id;
      await supabase.from('friendships').delete().or(`and(requester_id.eq.${userId},receiver_id.eq.${friendId}),and(requester_id.eq.${friendId},receiver_id.eq.${userId})`);
      loadFriends();
    } catch (e) { console.log('remove error', e); }
  };

  const getLevelFromXp = (xp: number) => Math.floor(xp / 100) + 1;

  return (
    <FadeInView style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Text style={{ fontSize: 50 }}>👥</Text>
          <Text style={{ fontSize: 28, fontWeight: '900', color: C.text, marginTop: 8 }}>Friends</Text>
          <Text style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Trade and learn together</Text>
        </View>

        {/* My Stats Card */}
        <View style={{ backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: C.blue, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.blue + '33', borderWidth: 2, borderColor: C.blue, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: C.blue }}>{username ? username.slice(0, 2).toUpperCase() : '??'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontWeight: '900', fontSize: 16 }}>{username || 'You'}</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Level {getLevelFromXp(xp)} · ⚡{xp} XP · 🔥{streak} streak</Text>
          </View>
          <View style={{ backgroundColor: C.blue + '22', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text style={{ color: C.blue, fontWeight: '800', fontSize: 12 }}>{friends.length} friends</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={{ flexDirection: 'row', backgroundColor: C.card2, borderRadius: 14, padding: 4, marginBottom: 20 }}>
          {(['friends', 'requests', 'search'] as const).map(t => (
            <TouchableOpacity key={t} onPress={() => setTab(t)} style={{ flex: 1, backgroundColor: tab === t ? C.blue : 'transparent', borderRadius: 10, paddingVertical: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
              <Text style={{ color: tab === t ? '#fff' : C.muted, fontWeight: '800', fontSize: 12 }}>
                {t === 'friends' ? `👥 Friends` : t === 'requests' ? `📨 Requests${requests.length > 0 ? ` (${requests.length})` : ''}` : '🔍 Search'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Friends Tab */}
        {tab === 'friends' && (
          <View style={{ gap: 12 }}>
            {loading ? (
              <View style={{ alignItems: 'center', paddingTop: 40 }}><Text style={{ fontSize: 40 }}>⏳</Text><Text style={{ color: C.muted, marginTop: 12 }}>Loading friends...</Text></View>
            ) : friends.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 40, gap: 14 }}>
                <Text style={{ fontSize: 60 }}>👥</Text>
                <Text style={{ fontSize: 18, fontWeight: '800', color: C.text }}>No friends yet</Text>
                <Text style={{ color: C.muted, textAlign: 'center', lineHeight: 22 }}>Search for traders by username and send them a friend request!</Text>
                <TouchableOpacity onPress={() => setTab('search')} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32 }}>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Find Friends 🔍</Text>
                </TouchableOpacity>
              </View>
            ) : (
              friends.map((friend: any) => (
                <View key={friend.id} style={{ backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.purple + '33', borderWidth: 2, borderColor: C.purple, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 16, fontWeight: '900', color: C.purple }}>{friend.username?.slice(0, 2).toUpperCase() || '??'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>{friend.username}</Text>
                    <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Lvl {getLevelFromXp(friend.xp || 0)} · ⚡{friend.xp || 0} XP · 🔥{friend.streak || 0}</Text>
                  </View>
                  <TouchableOpacity onPress={() => Alert.alert('Remove Friend', `Remove ${friend.username}?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => removeFriend(friend.id) }])}>
                    <Text style={{ color: C.border, fontSize: 18 }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {/* Requests Tab */}
        {tab === 'requests' && (
          <View style={{ gap: 12 }}>
            {requests.length === 0 ? (
              <View style={{ alignItems: 'center', paddingTop: 40, gap: 14 }}>
                <Text style={{ fontSize: 60 }}>📨</Text>
                <Text style={{ fontSize: 18, fontWeight: '800', color: C.text }}>No pending requests</Text>
                <Text style={{ color: C.muted, textAlign: 'center' }}>When someone sends you a friend request it'll show up here.</Text>
              </View>
            ) : (
              requests.map((req: any) => (
                <View key={req.id} style={{ backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                    <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.green + '33', borderWidth: 2, borderColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: 16, fontWeight: '900', color: C.green }}>{req.user?.username?.slice(0, 2).toUpperCase() || '??'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>{req.user?.username || 'Unknown'}</Text>
                      <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>⚡{req.user?.xp || 0} XP · 🔥{req.user?.streak || 0} streak</Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={() => acceptRequest(req.id, req.requester_id)} style={{ flex: 1, backgroundColor: C.green, borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontWeight: '800' }}>✅ Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => declineRequest(req.id)} style={{ flex: 1, backgroundColor: C.card2, borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
                      <Text style={{ color: C.muted, fontWeight: '800' }}>✕ Decline</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* Search Tab */}
        {tab === 'search' && (
          <View style={{ gap: 16 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput value={searchQuery} onChangeText={setSearchQuery} placeholder="Search by username..." placeholderTextColor={C.border} onSubmitEditing={handleSearch} style={{ flex: 1, backgroundColor: C.card2, borderRadius: 14, padding: 14, color: C.text, fontWeight: '600', borderWidth: 1, borderColor: C.border, fontSize: 15 }} />
              <TouchableOpacity onPress={handleSearch} style={{ backgroundColor: C.blue, borderRadius: 14, paddingHorizontal: 18, justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>🔍</Text>
              </TouchableOpacity>
            </View>
            {searching && <View style={{ alignItems: 'center', paddingTop: 20 }}><Text style={{ color: C.muted }}>Searching...</Text></View>}
            {!searching && searchResults.length === 0 && searchQuery.length > 0 && (
              <View style={{ alignItems: 'center', paddingTop: 30, gap: 10 }}>
                <Text style={{ fontSize: 40 }}>🔍</Text>
                <Text style={{ color: C.muted, textAlign: 'center' }}>No traders found with that username. Try a different search.</Text>
              </View>
            )}
            {searchResults.map((user: any) => {
              const alreadyFriend = friends.some(f => f.id === user.id);
              const requestSent = sentRequests.includes(user.id);
              return (
                <View key={user.id} style={{ backgroundColor: C.card, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.orange + '33', borderWidth: 2, borderColor: C.orange, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 16, fontWeight: '900', color: C.orange }}>{user.username?.slice(0, 2).toUpperCase() || '??'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>{user.username}</Text>
                    <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Lvl {getLevelFromXp(user.xp || 0)} · ⚡{user.xp || 0} XP · 🔥{user.streak || 0}</Text>
                  </View>
                  {alreadyFriend ? (
                    <View style={{ backgroundColor: C.green + '22', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}>
                      <Text style={{ color: C.green, fontWeight: '800', fontSize: 12 }}>✅ Friends</Text>
                    </View>
                  ) : requestSent ? (
                    <View style={{ backgroundColor: C.card2, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}>
                      <Text style={{ color: C.muted, fontWeight: '800', fontSize: 12 }}>Sent ✓</Text>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => sendFriendRequest(user.id)} style={{ backgroundColor: C.blue, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}>
                      <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>+ Add</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
            {!searching && searchQuery.length === 0 && (
              <View style={{ alignItems: 'center', paddingTop: 30, gap: 12 }}>
                <Text style={{ fontSize: 50 }}>🔍</Text>
                <Text style={{ color: C.text, fontWeight: '800', fontSize: 16 }}>Find Trading Friends</Text>
                <Text style={{ color: C.muted, textAlign: 'center', lineHeight: 22 }}>Search by username to find other TradeBud users. You need a username set on the leaderboard first.</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </FadeInView>
  );
}

function PaywallScreen({ onClose, onUpgrade }: { onClose: () => void; onUpgrade: () => void }) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  useEffect(() => { Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }).start(); }, []);
  return (
    <Modal transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' }}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }], backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 48, borderTopWidth: 2, borderTopColor: C.yellow }}>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 50 }}>⭐</Text>
            <Text style={{ fontSize: 28, fontWeight: '900', color: C.yellow, marginTop: 8 }}>TradeBud Pro</Text>
            <Text style={{ color: C.muted, fontSize: 14, marginTop: 6, textAlign: 'center' }}>Upgrade to unlock everything.</Text>
          </View>
          <View style={{ gap: 12, marginBottom: 24 }}>
            {[
              { icon: '🔓', text: 'Unlock ALL lessons in every course' },
              { icon: '🏦', text: 'SMC (Smart Money Concepts) course' },
              { icon: '💰', text: 'Funded Account Mastery course' },
              { icon: '⭐', text: 'Advanced Gold Strategies course' },
              { icon: '📈', text: 'Swing Trading full course' },
              { icon: '📋', text: 'Building a Trading Plan course' },
              { icon: '🧠', text: 'Advanced Psychology course' },
              { icon: '⚡', text: 'Scalping Mastery course' },
              { icon: '🌍', text: 'Global Macro Trading course' },
              { icon: '📅', text: 'Double XP on Daily Challenges (100 XP)' },
              { icon: '🏆', text: 'Exclusive Pro achievements' },
            ].map(f => (
              <View key={f.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={{ fontSize: 20 }}>{f.icon}</Text>
                <Text style={{ color: C.text, fontWeight: '600', fontSize: 14 }}>{f.text}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity onPress={onUpgrade} style={{ backgroundColor: C.yellow, borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ color: '#0F1923', fontWeight: '900', fontSize: 18 }}>START FREE TRIAL →</Text>
            <Text style={{ color: '#0F192380', fontSize: 12, marginTop: 2 }}>$4.99/month after 7-day free trial</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={{ alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ color: C.muted, fontSize: 15 }}>Maybe later</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

function AuthScreen({ onAuth }: { onAuth: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const handleAuth = async () => {
    if (!email || !password) { setError('Please enter email and password'); return; }
    setLoading(true); setError('');
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        Alert.alert('Check your email!', 'We sent you a confirmation link. Verify your email then log in.');
        setMode('login');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuth();
      }
    } catch (e: any) { setError(e.message || 'Something went wrong'); }
    setLoading(false);
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 28, paddingTop: 80, paddingBottom: 60 }}>
        <View style={{ alignItems: 'center', marginBottom: 40 }}>
          <Text style={{ fontSize: 80 }}>🕯️</Text>
          <Text style={{ fontSize: 36, fontWeight: '900', color: C.blue, marginTop: 8 }}>TradeBud</Text>
          <Text style={{ color: C.muted, fontSize: 14, marginTop: 4 }}>Learn trading. One lesson at a time.</Text>
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: C.card2, borderRadius: 14, padding: 4, marginBottom: 28 }}>
          {(['login', 'signup'] as const).map(m => (
            <TouchableOpacity key={m} onPress={() => { setMode(m); setError(''); }} style={{ flex: 1, backgroundColor: mode === m ? C.blue : 'transparent', borderRadius: 10, paddingVertical: 12, alignItems: 'center' }}>
              <Text style={{ color: mode === m ? '#fff' : C.muted, fontWeight: '800', fontSize: 15 }}>{m === 'login' ? 'Log In' : 'Sign Up'}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>EMAIL</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="your@email.com" placeholderTextColor={C.border} keyboardType="email-address" autoCapitalize="none" style={{ backgroundColor: C.card2, borderRadius: 14, padding: 16, color: C.text, fontWeight: '600', borderWidth: 1, borderColor: C.border, marginBottom: 16, fontSize: 16 }} />
        <Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>PASSWORD</Text>
        <TextInput value={password} onChangeText={setPassword} placeholder="••••••••" placeholderTextColor={C.border} secureTextEntry style={{ backgroundColor: C.card2, borderRadius: 14, padding: 16, color: C.text, fontWeight: '600', borderWidth: 1, borderColor: C.border, marginBottom: 24, fontSize: 16 }} />
        {error ? <Text style={{ color: C.red, marginBottom: 16, fontWeight: '700', textAlign: 'center' }}>{error}</Text> : null}
        <TouchableOpacity onPress={handleAuth} disabled={loading} style={{ backgroundColor: loading ? C.border : C.blue, borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 17 }}>{loading ? 'Please wait...' : mode === 'login' ? 'LOG IN →' : 'CREATE ACCOUNT →'}</Text>
        </TouchableOpacity>
        {mode === 'login' && (
          <TouchableOpacity onPress={async () => { if (!email) { setError('Enter your email first'); return; } await supabase.auth.resetPasswordForEmail(email); Alert.alert('Check your email', 'Password reset link sent!'); }} style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={{ color: C.muted, fontSize: 14 }}>Forgot password?</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function OnboardingScreen({ onComplete }: { onComplete: (goal: string, level: string) => void }) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState('');
  const [level, setLevel] = useState('');
  const goals = [{ id: 'day', icon: '⚡', label: 'Day Trading', desc: 'Short timeframes, intraday moves' }, { id: 'swing', icon: '📈', label: 'Swing Trading', desc: 'Hold trades for days or weeks' }, { id: 'basics', icon: '📚', label: 'Learn the Basics', desc: 'Start from scratch, build foundations' }];
  const levels = [{ id: 'beginner', icon: '🌱', label: 'Beginner', desc: 'New to trading, learning everything' }, { id: 'intermediate', icon: '📊', label: 'Intermediate', desc: 'Some experience, want to improve' }];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 60, paddingBottom: 20 }}>
        {[0, 1, 2].map(i => (<View key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 99, backgroundColor: i === step ? C.blue : i < step ? C.green : C.border }} />))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }}>
        {step === 0 && (<FadeInView><View style={{ alignItems: 'center', gap: 20, marginTop: 20 }}><Text style={{ fontSize: 90 }}>🕯️</Text><Text style={{ fontSize: 34, fontWeight: '900', color: C.blue, textAlign: 'center' }}>Welcome to{'\n'}TradeBud</Text><Text style={{ color: C.muted, fontSize: 16, textAlign: 'center', lineHeight: 24 }}>Learn trading the right way.{'\n'}One lesson at a time.</Text><View style={{ width: '100%', gap: 12, marginTop: 10 }}>{[{ icon: '🎯', text: 'Bite-sized lessons that actually stick' }, { icon: '🔥', text: 'Daily streaks to keep you consistent' }, { icon: '🥇', text: 'Real gold trading knowledge from someone who trades it live' }].map(f => (<View key={f.text} style={{ backgroundColor: C.card, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: C.border }}><Text style={{ fontSize: 24 }}>{f.icon}</Text><Text style={{ color: C.text, fontWeight: '700', fontSize: 14, flex: 1 }}>{f.text}</Text></View>))}</View><TouchableOpacity onPress={() => setStep(1)} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 16, width: '100%', alignItems: 'center', marginTop: 10 }}><Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>LET'S GO →</Text></TouchableOpacity></View></FadeInView>)}
        {step === 1 && (<FadeInView><View style={{ gap: 20, marginTop: 10 }}><Text style={{ fontSize: 26, fontWeight: '900', color: C.text }}>What's your goal? 🎯</Text><Text style={{ color: C.muted, fontSize: 15, marginTop: -10 }}>We'll personalise your experience</Text>{goals.map(g => (<TouchableOpacity key={g.id} onPress={() => setGoal(g.id)} style={{ backgroundColor: goal === g.id ? `${C.blue}22` : C.card, borderRadius: 16, padding: 20, borderWidth: 2, borderColor: goal === g.id ? C.blue : C.border, flexDirection: 'row', alignItems: 'center', gap: 16 }}><Text style={{ fontSize: 36 }}>{g.icon}</Text><View style={{ flex: 1 }}><Text style={{ fontWeight: '800', fontSize: 17, color: goal === g.id ? C.blue : C.text }}>{g.label}</Text><Text style={{ color: C.muted, fontSize: 13, marginTop: 3 }}>{g.desc}</Text></View>{goal === g.id && <Text style={{ color: C.blue, fontSize: 20 }}>✓</Text>}</TouchableOpacity>))}<TouchableOpacity onPress={() => goal && setStep(2)} style={{ backgroundColor: goal ? C.blue : C.border, borderRadius: 14, paddingVertical: 16, width: '100%', alignItems: 'center', marginTop: 8 }}><Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>CONTINUE →</Text></TouchableOpacity></View></FadeInView>)}
        {step === 2 && (<FadeInView><View style={{ gap: 20, marginTop: 10 }}><Text style={{ fontSize: 26, fontWeight: '900', color: C.text }}>Your experience level? 📊</Text><Text style={{ color: C.muted, fontSize: 15, marginTop: -10 }}>No judgment — be honest!</Text>{levels.map(l => (<TouchableOpacity key={l.id} onPress={() => setLevel(l.id)} style={{ backgroundColor: level === l.id ? `${C.green}22` : C.card, borderRadius: 16, padding: 20, borderWidth: 2, borderColor: level === l.id ? C.green : C.border, flexDirection: 'row', alignItems: 'center', gap: 16 }}><Text style={{ fontSize: 36 }}>{l.icon}</Text><View style={{ flex: 1 }}><Text style={{ fontWeight: '800', fontSize: 17, color: level === l.id ? C.green : C.text }}>{l.label}</Text><Text style={{ color: C.muted, fontSize: 13, marginTop: 3 }}>{l.desc}</Text></View>{level === l.id && <Text style={{ color: C.green, fontSize: 20 }}>✓</Text>}</TouchableOpacity>))}<TouchableOpacity onPress={() => level && onComplete(goal, level)} style={{ backgroundColor: level ? C.green : C.border, borderRadius: 14, paddingVertical: 16, width: '100%', alignItems: 'center', marginTop: 8 }}><Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>START LEARNING 🚀</Text></TouchableOpacity></View></FadeInView>)}
      </ScrollView>
    </View>
  );
}

function ProfileScreen({ onBack, xp, streak, trades, achievements, completed, username, email, isPremium, session, challengeStreak, streakFreeze, lastFreezeRefill, onShowFreeze, friendsCount }: any) {
  const level = Math.floor(xp / 100) + 1;
  const totalLessons = Object.keys(completed).length;
  const unlockedAchievements = Object.keys(achievements).length;
  const wins = trades.filter((t: any) => t.result === 'WIN').length;
  const totalTrades = trades.length;
  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;
  const totalPnl = trades.reduce((sum: number, t: any) => sum + (parseFloat(t.pnl) || 0), 0);
  const memberSince = session?.user?.created_at ? new Date(session.user.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '—';
  const currentLevelXp = xp % 100;
  const initials = username ? username.slice(0, 2).toUpperCase() : email ? email.slice(0, 2).toUpperCase() : '??';
  return (
    <FadeInView style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ alignItems: 'center', marginBottom: 28 }}>
          <View style={{ width: 90, height: 90, borderRadius: 45, backgroundColor: C.blue + '33', borderWidth: 3, borderColor: C.blue, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Text style={{ fontSize: 32, fontWeight: '900', color: C.blue }}>{initials}</Text>
          </View>
          <Text style={{ fontSize: 24, fontWeight: '900', color: C.text }}>{username || 'Anonymous Trader'}</Text>
          <Text style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>{email}</Text>
          {isPremium && (<View style={{ backgroundColor: C.yellow + '22', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 5, marginTop: 8, borderWidth: 1, borderColor: C.yellow + '44' }}><Text style={{ color: C.yellow, fontWeight: '800', fontSize: 13 }}>⭐ TradeBud Pro</Text></View>)}
          <Text style={{ color: C.border, fontSize: 12, marginTop: 8 }}>Member since {memberSince}</Text>
        </View>
        <View style={{ backgroundColor: C.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: C.border, marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ fontWeight: '900', fontSize: 18, color: C.text }}>Level {level}</Text>
            <Text style={{ color: C.blue, fontWeight: '800' }}>⚡ {xp} XP total</Text>
          </View>
          <View style={{ backgroundColor: C.border, borderRadius: 99, height: 10, overflow: 'hidden' }}>
            <View style={{ width: `${(currentLevelXp / 100) * 100}%`, height: 10, backgroundColor: C.blue, borderRadius: 99 }} />
          </View>
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>{currentLevelXp}/100 XP to Level {level + 1}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
          {[{ icon: '📚', label: 'Lessons', value: totalLessons, color: C.purple }, { icon: '🔥', label: 'Streak', value: `${streak}d`, color: C.orange }, { icon: '📅', label: 'Challenge', value: `${challengeStreak}d`, color: C.blue }].map(s => (
            <View key={s.label} style={{ flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
              <Text style={{ fontSize: 24 }}>{s.icon}</Text>
              <Text style={{ fontSize: 18, fontWeight: '900', color: s.color, marginTop: 4 }}>{s.value}</Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 2, textAlign: 'center' }}>{s.label}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
            <Text style={{ fontSize: 24 }}>🏆</Text>
            <Text style={{ fontSize: 18, fontWeight: '900', color: C.yellow, marginTop: 4 }}>{unlockedAchievements}/{ACHIEVEMENTS.length}</Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Achievements</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
            <Text style={{ fontSize: 24 }}>👥</Text>
            <Text style={{ fontSize: 18, fontWeight: '900', color: C.purple, marginTop: 4 }}>{friendsCount}</Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Friends</Text>
          </View>
          <TouchableOpacity onPress={onShowFreeze} style={{ flex: 1, backgroundColor: streakFreeze > 0 ? '#1CB0F618' : C.card, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: streakFreeze > 0 ? C.blue : C.border }}>
            <Text style={{ fontSize: 24 }}>🛡️</Text>
            <Text style={{ fontSize: 18, fontWeight: '900', color: streakFreeze > 0 ? C.blue : C.muted, marginTop: 4 }}>{streakFreeze > 0 ? 'Ready' : 'Used'}</Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Freeze</Text>
          </TouchableOpacity>
        </View>
        {totalTrades > 0 && (
          <View style={{ backgroundColor: C.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: C.border, marginBottom: 16 }}>
            <Text style={{ fontWeight: '900', fontSize: 16, color: C.text, marginBottom: 16 }}>📔 Trading Stats</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {[{ label: 'Trades', value: totalTrades, color: C.blue }, { label: 'Win Rate', value: `${winRate}%`, color: C.green }, { label: 'Total P&L', value: `$${totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(0)}`, color: totalPnl >= 0 ? C.green : C.red }].map(s => (
                <View key={s.label} style={{ flex: 1, backgroundColor: C.card2, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: s.color }}>{s.value}</Text>
                  <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        <View style={{ backgroundColor: C.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: C.border }}>
          <Text style={{ fontWeight: '900', fontSize: 16, color: C.text, marginBottom: 16 }}>📈 Course Progress</Text>
          {COURSES.filter(c => !c.premium || isPremium).map(course => {
            const done = course.lessons.filter((l: any) => completed[l.id]).length;
            const total = course.lessons.length;
            const pct = Math.round((done / total) * 100);
            return (
              <View key={course.id} style={{ marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ color: C.text, fontWeight: '700', fontSize: 13 }}>{course.icon} {course.title}</Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>{done}/{total}</Text>
                </View>
                <View style={{ backgroundColor: C.border, borderRadius: 99, height: 6 }}>
                  <View style={{ width: `${pct}%`, height: 6, backgroundColor: course.color, borderRadius: 99 }} />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </FadeInView>
  );
}

function LeaderboardScreen({ onBack, xp, streak, completed, username, onSetUsername }: any) {
  const [board, setBoard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNameModal, setShowNameModal] = useState(!username);
  const [nameInput, setNameInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fetchBoard = async () => {
    try { const { data } = await supabase.from('leaderboard').select('*').order('xp', { ascending: false }).limit(20); if (data) setBoard(data); } catch (e) { console.log('fetch error', e); }
    setLoading(false);
  };
  const submitScore = async (name: string) => {
    setSubmitting(true);
    try {
      const { data: existing } = await supabase.from('leaderboard').select('id').eq('username', name).single();
      if (existing) { await supabase.from('leaderboard').update({ xp, streak, lessons_completed: Object.keys(completed).length, updated_at: new Date().toISOString() }).eq('username', name); }
      else { await supabase.from('leaderboard').insert({ username: name, xp, streak, lessons_completed: Object.keys(completed).length }); }
      onSetUsername(name); setShowNameModal(false); fetchBoard();
    } catch (e) { console.log('submit error', e); }
    setSubmitting(false);
  };
  useEffect(() => { if (!showNameModal) { if (username) submitScore(username); else fetchBoard(); } }, [showNameModal]);
  const myRank = board.findIndex(p => p.username === username) + 1;
  return (
    <FadeInView style={{ flex: 1 }}>
      {showNameModal && (
        <Modal transparent animationType="fade">
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 30 }}>
              <View style={{ backgroundColor: C.card, borderRadius: 24, padding: 28, width: '100%', borderWidth: 1, borderColor: C.border }}>
                <Text style={{ fontSize: 40, textAlign: 'center' }}>🏆</Text>
                <Text style={{ fontSize: 22, fontWeight: '900', color: C.text, textAlign: 'center', marginTop: 12 }}>Join the Leaderboard!</Text>
                <Text style={{ color: C.muted, textAlign: 'center', marginTop: 6, marginBottom: 20, fontSize: 14 }}>Pick a username to show on the global leaderboard</Text>
                <TextInput value={nameInput} onChangeText={setNameInput} placeholder="Your username..." placeholderTextColor={C.border} maxLength={20} style={{ backgroundColor: C.card2, borderRadius: 12, padding: 14, color: C.text, fontWeight: '700', borderWidth: 1, borderColor: C.border, marginBottom: 16, fontSize: 16 }} />
                <TouchableOpacity onPress={() => nameInput.trim() && submitScore(nameInput.trim())} style={{ backgroundColor: nameInput.trim() ? C.blue : C.border, borderRadius: 14, paddingVertical: 14, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>{submitting ? 'Joining...' : 'JOIN LEADERBOARD 🚀'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setShowNameModal(false); fetchBoard(); }} style={{ marginTop: 12, alignItems: 'center' }}>
                  <Text style={{ color: C.muted, fontSize: 14 }}>Skip for now</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      )}
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Text style={{ fontSize: 50 }}>🏆</Text>
          <Text style={{ fontSize: 28, fontWeight: '900', color: C.yellow, marginTop: 8 }}>Global Leaderboard</Text>
          <Text style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>Top TradeBud learners worldwide</Text>
        </View>
        {username && myRank > 0 && (
          <View style={{ backgroundColor: '#1CB0F618', borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: C.blue, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Text style={{ fontSize: 28 }}>🎯</Text>
            <View style={{ flex: 1 }}><Text style={{ color: C.blue, fontWeight: '800', fontSize: 15 }}>Your Rank: #{myRank}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{xp} XP · {streak} day streak</Text></View>
            <TouchableOpacity onPress={() => submitScore(username)} style={{ backgroundColor: C.blue, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14 }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>Update</Text></TouchableOpacity>
          </View>
        )}
        {loading ? (<View style={{ alignItems: 'center', paddingTop: 40 }}><Text style={{ fontSize: 40 }}>⏳</Text><Text style={{ color: C.muted, marginTop: 12, fontWeight: '700' }}>Loading leaderboard...</Text></View>) : (
          board.map((player, idx) => {
            const isMe = player.username === username;
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : null;
            return (
              <View key={player.id} style={{ backgroundColor: isMe ? '#1CB0F618' : C.card, borderRadius: 16, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: isMe ? C.blue : C.border, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Text style={{ fontSize: medal ? 24 : 16, fontWeight: '900', color: C.muted, width: 36, textAlign: 'center' }}>{medal || `#${idx + 1}`}</Text>
                <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', fontSize: 16, color: isMe ? C.blue : C.text }}>{player.username}{isMe ? ' (you)' : ''}</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{player.lessons_completed} lessons · {player.streak}🔥</Text></View>
                <Text style={{ fontWeight: '900', fontSize: 16, color: C.yellow }}>⚡{player.xp}</Text>
              </View>
            );
          })
        )}
        {!username && !loading && (<TouchableOpacity onPress={() => setShowNameModal(true)} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 10 }}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 16 }}>Join the Leaderboard 🚀</Text></TouchableOpacity>)}
      </ScrollView>
    </FadeInView>
  );
}

function RiskCalculatorScreen({ onBack, savedBalance, onSaveBalance }: any) {
  const [balance, setBalance] = useState(savedBalance || '');
  const [riskPct, setRiskPct] = useState('1');
  const [entry, setEntry] = useState('');
  const [stopLoss, setStopLoss] = useState('');
  const bal = parseFloat(balance) || 0;
  const risk = parseFloat(riskPct) || 1;
  const dollarRisk = bal * (risk / 100);
  const pipDistance = Math.abs((parseFloat(entry) || 0) - (parseFloat(stopLoss) || 0));
  const lotSize = pipDistance > 0 ? (dollarRisk / (pipDistance * 100)).toFixed(2) : '—';
  const pipValue = pipDistance > 0 ? dollarRisk / pipDistance : 0;
  const riskLevels = ['0.5', '1', '1.5', '2', '3'];
  return (
    <FadeInView style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ alignItems: 'center', marginBottom: 28 }}><Text style={{ fontSize: 40 }}>📐</Text><Text style={{ fontSize: 28, fontWeight: '900', color: C.text, marginTop: 8 }}>Risk Calculator</Text><Text style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>XAU/USD position size calculator</Text></View>
        <Text style={{ fontSize: 11, letterSpacing: 2, color: C.muted, fontWeight: '800', textTransform: 'uppercase', marginBottom: 10 }}>Account Balance ($)</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          <TextInput value={balance} onChangeText={setBalance} placeholder="e.g. 10000" placeholderTextColor={C.border} keyboardType="numeric" style={{ flex: 1, backgroundColor: C.card2, borderRadius: 14, padding: 16, color: C.text, fontWeight: '700', borderWidth: 1, borderColor: C.border, fontSize: 18 }} />
          <TouchableOpacity onPress={() => onSaveBalance(balance)} style={{ backgroundColor: C.green, borderRadius: 14, paddingHorizontal: 16, justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>💾 Save</Text></TouchableOpacity>
        </View>
        <Text style={{ fontSize: 11, letterSpacing: 2, color: C.muted, fontWeight: '800', textTransform: 'uppercase', marginBottom: 10 }}>Risk Per Trade</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          {riskLevels.map(r => (<TouchableOpacity key={r} onPress={() => setRiskPct(r)} style={{ flex: 1, backgroundColor: riskPct === r ? C.blue : C.card2, borderRadius: 12, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: riskPct === r ? C.blue : C.border }}><Text style={{ color: riskPct === r ? '#fff' : C.muted, fontWeight: '800', fontSize: 13 }}>{r}%</Text></TouchableOpacity>))}
        </View>
        <Text style={{ fontSize: 11, letterSpacing: 2, color: C.muted, fontWeight: '800', textTransform: 'uppercase', marginBottom: 10 }}>Trade Prices (XAU/USD)</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          <View style={{ flex: 1 }}><Text style={{ color: C.muted, fontSize: 12, fontWeight: '700', marginBottom: 6 }}>Entry Price</Text><TextInput value={entry} onChangeText={setEntry} placeholder="e.g. 2650.00" placeholderTextColor={C.border} keyboardType="numeric" style={{ backgroundColor: C.card2, borderRadius: 14, padding: 14, color: C.text, fontWeight: '700', borderWidth: 1, borderColor: C.border, fontSize: 16 }} /></View>
          <View style={{ flex: 1 }}><Text style={{ color: C.muted, fontSize: 12, fontWeight: '700', marginBottom: 6 }}>Stop Loss</Text><TextInput value={stopLoss} onChangeText={setStopLoss} placeholder="e.g. 2640.00" placeholderTextColor={C.border} keyboardType="numeric" style={{ backgroundColor: C.card2, borderRadius: 14, padding: 14, color: C.text, fontWeight: '700', borderWidth: 1, borderColor: C.border, fontSize: 16 }} /></View>
        </View>
        <View style={{ backgroundColor: C.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: C.border, gap: 16 }}>
          <Text style={{ fontSize: 16, fontWeight: '900', color: C.text, marginBottom: 4 }}>📊 Position Size Results</Text>
          {[{ label: 'Dollar Risk', value: bal > 0 ? `$${dollarRisk.toFixed(2)}` : '—', color: C.red, icon: '💵' }, { label: 'Stop Distance', value: pipDistance > 0 ? `${pipDistance.toFixed(2)} pts` : '—', color: C.yellow, icon: '📏' }, { label: 'Pip Value', value: pipValue > 0 ? `$${pipValue.toFixed(2)}/pt` : '—', color: C.purple, icon: '⚡' }, { label: 'Recommended Lot Size', value: lotSize !== '—' ? `${lotSize} lots` : '—', color: C.green, icon: '🎯' }].map(r => (
            <View key={r.label} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Text style={{ fontSize: 20 }}>{r.icon}</Text><Text style={{ color: C.muted, fontWeight: '700', fontSize: 14 }}>{r.label}</Text></View>
              <Text style={{ color: r.color, fontWeight: '900', fontSize: 18 }}>{r.value}</Text>
            </View>
          ))}
        </View>
        <View style={{ backgroundColor: '#1CB0F610', borderRadius: 16, padding: 16, marginTop: 20, borderWidth: 1, borderColor: '#1CB0F630' }}>
          <Text style={{ color: C.blue, fontWeight: '800', marginBottom: 6 }}>💡 How to use</Text>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20 }}>Enter your account balance, pick your risk %, then enter your entry and stop loss prices. The calculator tells you exactly how many lots to trade.</Text>
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 10, lineHeight: 18, fontStyle: 'italic' }}>Based on XAU/USD where 1 standard lot = $100 per point. Always verify with your broker.</Text>
        </View>
      </ScrollView>
    </FadeInView>
  );
}

const PAIRS = ['XAU/USD', 'EUR/USD', 'GBP/USD', 'USD/JPY', 'BTC/USD', 'Other'];

function AddTradeModal({ onSave, onClose }: { onSave: (trade: any) => void; onClose: () => void }) {
  const [pair, setPair] = useState('XAU/USD');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [entry, setEntry] = useState('');
  const [exit, setExit] = useState('');
  const [pnl, setPnl] = useState('');
  const [result, setResult] = useState<'WIN' | 'LOSS' | 'BREAKEVEN'>('WIN');
  const [notes, setNotes] = useState('');
  const handleSave = () => {
    if (!entry) return;
    onSave({ id: Date.now().toString(), pair, direction, entry, exit, pnl, result, notes, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) });
  };
  return (
    <Modal transparent animationType="slide">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 48 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 20, fontWeight: '900', color: C.text }}>📔 Log a Trade</Text>
              <TouchableOpacity onPress={onClose}><Text style={{ color: C.muted, fontSize: 20 }}>✕</Text></TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>PAIR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {PAIRS.map(p => (<TouchableOpacity key={p} onPress={() => setPair(p)} style={{ backgroundColor: pair === p ? C.blue : C.card2, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: pair === p ? C.blue : C.border }}><Text style={{ color: pair === p ? '#fff' : C.muted, fontWeight: '700', fontSize: 13 }}>{p}</Text></TouchableOpacity>))}
                </View>
              </ScrollView>
              <Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>DIRECTION</Text>
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
                {(['BUY', 'SELL'] as const).map(d => (<TouchableOpacity key={d} onPress={() => setDirection(d)} style={{ flex: 1, backgroundColor: direction === d ? (d === 'BUY' ? C.green : C.red) : C.card2, borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: direction === d ? (d === 'BUY' ? C.green : C.red) : C.border }}><Text style={{ color: direction === d ? '#fff' : C.muted, fontWeight: '800', fontSize: 16 }}>{d === 'BUY' ? '📈 BUY' : '📉 SELL'}</Text></TouchableOpacity>))}
              </View>
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
                <View style={{ flex: 1 }}><Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>ENTRY</Text><TextInput value={entry} onChangeText={setEntry} placeholder="e.g. 2650.00" placeholderTextColor={C.border} keyboardType="numeric" style={{ backgroundColor: C.card2, borderRadius: 12, padding: 14, color: C.text, fontWeight: '700', borderWidth: 1, borderColor: C.border }} /></View>
                <View style={{ flex: 1 }}><Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>EXIT</Text><TextInput value={exit} onChangeText={setExit} placeholder="e.g. 2670.00" placeholderTextColor={C.border} keyboardType="numeric" style={{ backgroundColor: C.card2, borderRadius: 12, padding: 14, color: C.text, fontWeight: '700', borderWidth: 1, borderColor: C.border }} /></View>
              </View>
              <Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>RESULT</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                {(['WIN', 'LOSS', 'BREAKEVEN'] as const).map(r => { const col = r === 'WIN' ? C.green : r === 'LOSS' ? C.red : C.yellow; return (<TouchableOpacity key={r} onPress={() => setResult(r)} style={{ flex: 1, backgroundColor: result === r ? `${col}22` : C.card2, borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: result === r ? col : C.border }}><Text style={{ color: result === r ? col : C.muted, fontWeight: '800', fontSize: 12 }}>{r === 'WIN' ? '✅ WIN' : r === 'LOSS' ? '❌ LOSS' : '➖ B/E'}</Text></TouchableOpacity>); })}
              </View>
              <Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>PROFIT / LOSS ($)</Text>
              <TextInput value={pnl} onChangeText={setPnl} placeholder="e.g. +150 or -80" placeholderTextColor={C.border} keyboardType="numeric" style={{ backgroundColor: C.card2, borderRadius: 12, padding: 14, color: C.text, fontWeight: '700', borderWidth: 1, borderColor: C.border, marginBottom: 16 }} />
              <Text style={{ color: C.muted, fontSize: 12, fontWeight: '800', marginBottom: 8, letterSpacing: 1 }}>NOTES / WHAT YOU LEARNED</Text>
              <TextInput value={notes} onChangeText={setNotes} placeholder="What did you learn from this trade?" placeholderTextColor={C.border} multiline numberOfLines={3} style={{ backgroundColor: C.card2, borderRadius: 12, padding: 14, color: C.text, fontWeight: '600', borderWidth: 1, borderColor: C.border, marginBottom: 24, minHeight: 80, textAlignVertical: 'top' }} />
              <TouchableOpacity onPress={handleSave} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 17 }}>SAVE TRADE 📔</Text></TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function JournalScreen({ trades, onAdd, onDelete, onBack }: any) {
  const [showAdd, setShowAdd] = useState(false);
  const wins = trades.filter((t: any) => t.result === 'WIN').length;
  const losses = trades.filter((t: any) => t.result === 'LOSS').length;
  const winRate = trades.length > 0 ? Math.round((wins / trades.length) * 100) : 0;
  const totalPnl = trades.reduce((sum: number, t: any) => sum + (parseFloat(t.pnl) || 0), 0);
  return (
    <FadeInView style={{ flex: 1 }}>
      {showAdd && <AddTradeModal onSave={(trade) => { onAdd(trade); setShowAdd(false); }} onClose={() => setShowAdd(false)} />}
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 80 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <View><Text style={{ fontSize: 28, fontWeight: '900', color: C.text }}>📔 Trade Journal</Text><Text style={{ color: C.muted, fontSize: 13, marginTop: 2 }}>{trades.length} trades logged</Text></View>
          <TouchableOpacity onPress={() => setShowAdd(true)} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 18 }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>+ Add</Text></TouchableOpacity>
        </View>
        {trades.length > 0 && (
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
            {[{ label: 'Win Rate', value: `${winRate}%`, color: C.green }, { label: 'Wins', value: wins, color: C.green }, { label: 'Losses', value: losses, color: C.red }, { label: 'P&L', value: `$${totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(0)}`, color: totalPnl >= 0 ? C.green : C.red }].map(s => (
              <View key={s.label} style={{ flex: 1, backgroundColor: C.card, borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: C.border }}><Text style={{ fontSize: 16, fontWeight: '900', color: s.color }}>{s.value}</Text><Text style={{ fontSize: 9, color: C.muted, marginTop: 2 }}>{s.label}</Text></View>
            ))}
          </View>
        )}
        {trades.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60, gap: 14 }}>
            <Text style={{ fontSize: 60 }}>📔</Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: C.text }}>No trades yet</Text>
            <Text style={{ color: C.muted, textAlign: 'center', lineHeight: 22 }}>Start logging your trades to track your progress and spot patterns in your trading.</Text>
            <TouchableOpacity onPress={() => setShowAdd(true)} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32, marginTop: 8 }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Log Your First Trade</Text></TouchableOpacity>
          </View>
        ) : (
          trades.slice().reverse().map((trade: any) => {
            const resultColor = trade.result === 'WIN' ? C.green : trade.result === 'LOSS' ? C.red : C.yellow;
            const pnlNum = parseFloat(trade.pnl);
            return (
              <View key={trade.id} style={{ backgroundColor: C.card, borderRadius: 16, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: C.border, borderLeftWidth: 4, borderLeftColor: resultColor }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <Text style={{ fontWeight: '900', fontSize: 16, color: C.text }}>{trade.pair}</Text>
                      <View style={{ backgroundColor: trade.direction === 'BUY' ? `${C.green}22` : `${C.red}22`, borderRadius: 6, paddingVertical: 2, paddingHorizontal: 8 }}><Text style={{ color: trade.direction === 'BUY' ? C.green : C.red, fontWeight: '800', fontSize: 11 }}>{trade.direction === 'BUY' ? '📈 BUY' : '📉 SELL'}</Text></View>
                      <View style={{ backgroundColor: `${resultColor}22`, borderRadius: 6, paddingVertical: 2, paddingHorizontal: 8 }}><Text style={{ color: resultColor, fontWeight: '800', fontSize: 11 }}>{trade.result}</Text></View>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 16, marginBottom: trade.notes ? 10 : 0 }}>
                      {trade.entry && <Text style={{ color: C.muted, fontSize: 12 }}>Entry: <Text style={{ color: C.text, fontWeight: '700' }}>{trade.entry}</Text></Text>}
                      {trade.exit && <Text style={{ color: C.muted, fontSize: 12 }}>Exit: <Text style={{ color: C.text, fontWeight: '700' }}>{trade.exit}</Text></Text>}
                      {trade.pnl && <Text style={{ color: C.muted, fontSize: 12 }}>P&L: <Text style={{ color: !isNaN(pnlNum) && pnlNum >= 0 ? C.green : C.red, fontWeight: '700' }}>${trade.pnl}</Text></Text>}
                    </View>
                    {trade.notes ? <Text style={{ color: C.muted, fontSize: 12, fontStyle: 'italic', lineHeight: 18 }}>"{trade.notes}"</Text> : null}
                    <Text style={{ color: C.border, fontSize: 11, marginTop: 8 }}>{trade.date}</Text>
                  </View>
                  <TouchableOpacity onPress={() => onDelete(trade.id)} style={{ padding: 4 }}><Text style={{ color: C.border, fontSize: 16 }}>🗑️</Text></TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </FadeInView>
  );
}

function AchievementsScreen({ achievements, onBack }: any) {
  const unlocked = Object.keys(achievements).length;
  return (
    <FadeInView style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ alignItems: 'center', marginBottom: 28 }}>
          <Text style={{ fontSize: 50 }}>🏆</Text>
          <Text style={{ fontSize: 28, fontWeight: '900', color: C.yellow, marginTop: 8 }}>Achievements</Text>
          <Text style={{ color: C.muted, marginTop: 4 }}>{unlocked}/{ACHIEVEMENTS.length} unlocked</Text>
          <View style={{ backgroundColor: C.border, borderRadius: 99, height: 8, width: '100%', marginTop: 14 }}>
            <View style={{ width: `${(unlocked / ACHIEVEMENTS.length) * 100}%`, height: 8, backgroundColor: C.yellow, borderRadius: 99 }} />
          </View>
        </View>
        {ACHIEVEMENTS.map(a => {
          const done = !!achievements[a.id];
          return (
            <View key={a.id} style={{ backgroundColor: done ? '#FFD90012' : C.card, borderRadius: 16, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: done ? C.yellow : C.border, flexDirection: 'row', alignItems: 'center', gap: 16, opacity: done ? 1 : 0.5 }}>
              <Text style={{ fontSize: 36 }}>{done ? a.icon : '🔒'}</Text>
              <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', fontSize: 16, color: done ? C.yellow : C.muted }}>{a.title}</Text><Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{a.desc}</Text></View>
              {done && <Text style={{ color: C.yellow, fontSize: 18 }}>✓</Text>}
            </View>
          );
        })}
      </ScrollView>
    </FadeInView>
  );
}

function SettingsScreen({ onBack, onReset, onSignOut, notifHour, onChangeNotifHour, goal, level, email, isPremium, onUpgrade }: any) {
  const hours = [6, 7, 8, 9, 10, 17, 18, 19, 20, 21];
  const goalLabels: Record<string, string> = { day: '⚡ Day Trading', swing: '📈 Swing Trading', basics: '📚 Learn Basics' };
  const levelLabels: Record<string, string> = { beginner: '🌱 Beginner', intermediate: '📊 Intermediate' };
  return (
    <FadeInView style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ alignItems: 'center', marginBottom: 28 }}><Text style={{ fontSize: 40 }}>⚙️</Text><Text style={{ fontSize: 28, fontWeight: '900', color: C.text, marginTop: 8 }}>Settings</Text></View>
        {!isPremium && (<TouchableOpacity onPress={onUpgrade} style={{ backgroundColor: '#FFD90018', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.yellow, marginBottom: 24, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Text style={{ fontSize: 32 }}>⭐</Text><View style={{ flex: 1 }}><Text style={{ color: C.yellow, fontWeight: '900', fontSize: 16 }}>Upgrade to Pro</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>Unlock all courses · $4.99/month</Text></View><Text style={{ color: C.yellow, fontSize: 18 }}>›</Text></TouchableOpacity>)}
        {isPremium && (<View style={{ backgroundColor: '#FFD90018', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.yellow, marginBottom: 24, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Text style={{ fontSize: 28 }}>⭐</Text><View><Text style={{ color: C.yellow, fontWeight: '900' }}>TradeBud Pro</Text><Text style={{ color: C.muted, fontSize: 12 }}>All courses unlocked</Text></View></View>)}
        <Text style={{ fontSize: 11, letterSpacing: 2, color: C.muted, fontWeight: '800', textTransform: 'uppercase', marginBottom: 12 }}>Your Account</Text>
        <View style={{ backgroundColor: C.card, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.border, marginBottom: 24, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.muted, fontWeight: '700' }}>Email</Text><Text style={{ color: C.text, fontWeight: '800', fontSize: 13 }}>{email}</Text></View>
          <View style={{ height: 1, backgroundColor: C.border }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.muted, fontWeight: '700' }}>Goal</Text><Text style={{ color: C.text, fontWeight: '800' }}>{goalLabels[goal] || '—'}</Text></View>
          <View style={{ height: 1, backgroundColor: C.border }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: C.muted, fontWeight: '700' }}>Level</Text><Text style={{ color: C.text, fontWeight: '800' }}>{levelLabels[level] || '—'}</Text></View>
        </View>
        <Text style={{ fontSize: 11, letterSpacing: 2, color: C.muted, fontWeight: '800', textTransform: 'uppercase', marginBottom: 12 }}>Daily Reminder Time</Text>
        <View style={{ backgroundColor: C.card, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.border, marginBottom: 24 }}>
          <Text style={{ color: C.muted, fontSize: 13, marginBottom: 14, fontWeight: '600' }}>Pick when you want your daily streak reminder</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {hours.map(h => (<TouchableOpacity key={h} onPress={() => onChangeNotifHour(h)} style={{ backgroundColor: notifHour === h ? C.blue : C.card2, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: notifHour === h ? C.blue : C.border }}><Text style={{ color: notifHour === h ? '#fff' : C.muted, fontWeight: '800', fontSize: 13 }}>{h < 12 ? `${h}am` : h === 12 ? '12pm' : `${h - 12}pm`}</Text></TouchableOpacity>))}
          </View>
        </View>
        <TouchableOpacity onPress={onSignOut} style={{ backgroundColor: C.card, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.border, alignItems: 'center', marginBottom: 12 }}><Text style={{ color: C.blue, fontWeight: '800', fontSize: 16 }}>🚪 Sign Out</Text></TouchableOpacity>
        <TouchableOpacity onPress={onReset} style={{ backgroundColor: '#FF4B4B18', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: C.red, alignItems: 'center' }}><Text style={{ color: C.red, fontWeight: '800', fontSize: 16 }}>🔄 Reset All Progress</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>This will clear all XP, streaks and completed lessons</Text></TouchableOpacity>
        <Text style={{ color: C.border, fontSize: 12, textAlign: 'center', marginTop: 40, fontWeight: '600' }}>TradeBud v1.0.0 🕯️</Text>
      </ScrollView>
    </FadeInView>
  );
}

function HomeScreen({ xp, streak, completed, achievements, trades, isPremium, challengeStreak, lastChallengeDate, streakFreeze, friendsCount, onSelect, onAchievements, onSettings, onJournal, onLeaderboard, onCalculator, onUpgrade, onProfile, onChallenge, onFriends }: any) {
  const today = new Date().toDateString();
  const challengeDone = lastChallengeDate === today;
  return (
    <FadeInView style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <View style={{ alignItems: 'center', marginBottom: 32, marginTop: 20 }}>
          <TouchableOpacity onPress={onProfile} style={{ position: 'absolute', left: 0, top: 0 }}>
            <View style={{ backgroundColor: C.card, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: C.border }}>
              <Text style={{ color: C.blue, fontWeight: '800', fontSize: 13 }}>👤 Profile</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={onSettings} style={{ position: 'absolute', right: 0, top: 0 }}>
            <Text style={{ fontSize: 24 }}>⚙️</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 80 }}>🕯️</Text>
          <Text style={{ fontSize: 36, fontWeight: '900', color: C.blue, marginTop: 8 }}>TradeBud</Text>
          {isPremium && <View style={{ backgroundColor: C.yellow + '22', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 4, marginTop: 6 }}><Text style={{ color: C.yellow, fontWeight: '800', fontSize: 13 }}>⭐ Pro Member</Text></View>}
          {!isPremium && <Text style={{ color: C.muted, fontSize: 14, marginTop: 4 }}>Learn trading. One lesson at a time. 🚀</Text>}
        </View>
        <TouchableOpacity onPress={onChallenge} style={{ backgroundColor: challengeDone ? '#26C28115' : '#1CB0F618', borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: challengeDone ? C.green : C.blue, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Text style={{ fontSize: 28 }}>{challengeDone ? '✅' : '📅'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: challengeDone ? C.green : C.blue, fontWeight: '900', fontSize: 15 }}>{challengeDone ? 'Challenge Complete!' : 'Daily Challenge'}</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{challengeDone ? `${challengeStreak} day streak 🔥` : `${isPremium ? '100' : '50'} XP · Tap to play`}</Text>
          </View>
          {!challengeDone && <View style={{ backgroundColor: C.blue, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>PLAY →</Text></View>}
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          {[{ label: 'Total XP', value: xp, icon: '⚡', color: C.blue }, { label: 'Lessons', value: Object.keys(completed).length, icon: '📚', color: C.purple }, { label: `Streak${streakFreeze > 0 ? ' 🛡️' : ''}`, value: `${streak}d`, icon: '🔥', color: C.orange }].map(s => (
            <View key={s.label} style={{ flex: 1, backgroundColor: C.card, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
              <Text style={{ fontSize: 22 }}>{s.icon}</Text>
              <Text style={{ fontSize: 20, fontWeight: '900', color: s.color }}>{s.value}</Text>
              <Text style={{ fontSize: 10, color: C.muted }}>{s.label}</Text>
            </View>
          ))}
        </View>
        {!isPremium && (<TouchableOpacity onPress={onUpgrade} style={{ backgroundColor: '#FFD90018', borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: C.yellow, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Text style={{ fontSize: 28 }}>⭐</Text><View style={{ flex: 1 }}><Text style={{ color: C.yellow, fontWeight: '900', fontSize: 15 }}>Unlock TradeBud Pro</Text><Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>9 premium courses · Double challenge XP · $4.99/month</Text></View><Text style={{ color: C.yellow, fontSize: 18 }}>›</Text></TouchableOpacity>)}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={onAchievements} style={{ flex: 1, backgroundColor: '#FFD90015', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#FFD90040', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 22 }}>🏆</Text>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: C.yellow, fontSize: 12 }}>Achievements</Text><Text style={{ color: C.muted, fontSize: 10 }}>{Object.keys(achievements).length}/{ACHIEVEMENTS.length}</Text></View>
          </TouchableOpacity>
          <TouchableOpacity onPress={onJournal} style={{ flex: 1, backgroundColor: '#1CB0F615', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#1CB0F640', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 22 }}>📔</Text>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: C.blue, fontSize: 12 }}>Journal</Text><Text style={{ color: C.muted, fontSize: 10 }}>{trades.length} trades</Text></View>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={onLeaderboard} style={{ flex: 1, backgroundColor: '#26C28115', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#26C28140', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 22 }}>📊</Text>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: C.green, fontSize: 12 }}>Ranks</Text><Text style={{ color: C.muted, fontSize: 10 }}>Global</Text></View>
          </TouchableOpacity>
          <TouchableOpacity onPress={onCalculator} style={{ flex: 1, backgroundColor: '#FF960015', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#FF960040', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 22 }}>📐</Text>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: C.orange, fontSize: 12 }}>Calculator</Text><Text style={{ color: C.muted, fontSize: 10 }}>Risk size</Text></View>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          <TouchableOpacity onPress={onFriends} style={{ flex: 1, backgroundColor: '#CE82FF15', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#CE82FF40', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 22 }}>👥</Text>
            <View style={{ flex: 1 }}><Text style={{ fontWeight: '800', color: C.purple, fontSize: 12 }}>Friends</Text><Text style={{ color: C.muted, fontSize: 10 }}>{friendsCount} friends</Text></View>
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
        </View>
        <Text style={{ fontSize: 11, letterSpacing: 2, color: C.muted, fontWeight: '800', textTransform: 'uppercase', marginBottom: 14 }}>Your Courses</Text>
        {COURSES.map(course => (<AnimatedCourseCard key={course.id} course={course} completed={completed} onSelect={onSelect} isPremium={isPremium} />))}
      </ScrollView>
    </FadeInView>
  );
}

function CourseMap({ course, completed, onLesson, onBack, isPremium, onUpgrade }: any) {
  return (
    <FadeInView style={{ flex: 1 }}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 20, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>‹ Back</Text></TouchableOpacity>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <Text style={{ fontSize: 40 }}>{course.icon}</Text>
          <View style={{ flex: 1 }}><Text style={{ fontWeight: '900', fontSize: 22, color: course.color }}>{course.title}</Text><Text style={{ color: C.muted, fontSize: 13 }}>{course.desc}</Text></View>
        </View>
        {course.lessons.map((lesson: any, idx: number) => {
          const done = !!completed[lesson.id];
          const locked = idx > 0 && !completed[course.lessons[idx - 1].id];
          const premiumLocked = idx >= FREE_LESSONS && course.premium && !isPremium;
          return (
            <TouchableOpacity key={lesson.id} onPress={() => { if (premiumLocked) { onUpgrade(); return; } if (!locked) onLesson(lesson); }} disabled={locked && !premiumLocked}
              style={{ backgroundColor: done ? `${course.color}18` : C.card2, borderRadius: 18, padding: 20, marginBottom: 14, borderWidth: 2, borderColor: done ? course.color : premiumLocked ? C.yellow + '66' : C.border, opacity: locked && !premiumLocked ? 0.5 : 1, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: done ? course.color : premiumLocked ? C.yellow + '33' : C.card, borderWidth: 2, borderColor: done ? course.color : premiumLocked ? C.yellow : course.color, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontWeight: '900', color: done ? '#fff' : premiumLocked ? C.yellow : course.color }}>{locked && !premiumLocked ? '🔒' : done ? '✓' : premiumLocked ? '⭐' : `${idx + 1}`}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', fontSize: 16, color: premiumLocked ? C.yellow : locked ? C.muted : C.text }}>{lesson.title}</Text>
                <Text style={{ fontSize: 12, color: premiumLocked ? C.yellow : C.muted, marginTop: 3 }}>{done ? '✅ Completed' : premiumLocked ? '⭐ Pro lesson — upgrade to unlock' : `+${lesson.xp} XP`}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </FadeInView>
  );
}

function LessonScreen({ lesson, onComplete, onBack }: any) {
  const [phase, setPhase] = useState<'slides' | 'quiz' | 'done'>('slides');
  const [slideIdx, setSlideIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const xpPer = Math.round(lesson.xp / lesson.quiz.length);
  const slide = lesson.slides[slideIdx];
  const q = lesson.quiz[quizIdx];
  const correct = selected === q?.ans;
  const totalSteps = lesson.slides.length + lesson.quiz.length;
  const currentStep = phase === 'slides' ? slideIdx : phase === 'quiz' ? lesson.slides.length + quizIdx : totalSteps;
  const nextSlide = () => { if (slideIdx < lesson.slides.length - 1) setSlideIdx(s => s + 1); else setPhase('quiz'); };
  const nextQuestion = () => {
    const newScore = selected === q.ans ? score + 1 : score;
    if (selected === q.ans) setScore(newScore);
    setSelected(null);
    if (quizIdx < lesson.quiz.length - 1) { setQuizIdx(qi => qi + 1); }
    else { const perfect = newScore === lesson.quiz.length; setPhase('done'); setShowConfetti(true); onComplete(newScore * xpPer, perfect); }
  };
  return (
    <FadeInView style={{ flex: 1 }}>
      {showConfetti && <Confetti />}
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 16, marginTop: 10 }}><Text style={{ color: C.blue, fontSize: 16, fontWeight: '800' }}>✕ Exit</Text></TouchableOpacity>
        <View style={{ backgroundColor: C.border, borderRadius: 99, height: 8, marginBottom: 28 }}>
          <View style={{ width: `${(currentStep / totalSteps) * 100}%`, height: 8, backgroundColor: C.blue, borderRadius: 99 }} />
        </View>
        {phase === 'slides' && (
          <View style={{ alignItems: 'center', gap: 20 }}>
            <Text style={{ fontSize: 80 }}>{slide.buddy}</Text>
            <View style={{ backgroundColor: C.card2, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: C.border, width: '100%' }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: C.text, lineHeight: 26, marginBottom: 12 }}>{slide.text}</Text>
              <Text style={{ fontSize: 13, color: C.muted, lineHeight: 20 }}>{slide.detail}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {lesson.slides.map((_: any, i: number) => (<View key={i} style={{ width: i === slideIdx ? 24 : 8, height: 8, borderRadius: 99, backgroundColor: i === slideIdx ? C.blue : C.border }} />))}
            </View>
            <TouchableOpacity onPress={nextSlide} style={{ backgroundColor: C.blue, borderRadius: 14, paddingVertical: 16, width: '100%', alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>{slideIdx < lesson.slides.length - 1 ? 'CONTINUE →' : 'START QUIZ →'}</Text>
            </TouchableOpacity>
          </View>
        )}
        {phase === 'quiz' && (
          <View style={{ gap: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: C.muted, fontWeight: '700' }}>Question {quizIdx + 1}/{lesson.quiz.length}</Text>
              <Text style={{ fontSize: 40 }}>{selected === null ? '🤔' : correct ? '🌟' : '😢'}</Text>
            </View>
            <View style={{ backgroundColor: C.card2, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: C.border }}>
              <Text style={{ fontSize: 17, fontWeight: '700', color: C.text, lineHeight: 24 }}>{q.q}</Text>
            </View>
            {q.opts.map((opt: string, i: number) => {
              let bg = C.card2, border = C.border, col = C.text;
              if (selected !== null) { if (i === q.ans) { bg = '#26C28122'; border = C.green; col = C.green; } else if (i === selected) { bg = '#FF4B4B22'; border = C.red; col = C.red; } }
              return (<TouchableOpacity key={i} onPress={() => selected === null && setSelected(i)} disabled={selected !== null} style={{ backgroundColor: bg, borderRadius: 14, padding: 16, borderWidth: 2, borderColor: border, marginTop: 8 }}><Text style={{ color: col, fontWeight: '700', fontSize: 15 }}>{['A', 'B', 'C', 'D'][i]}. {opt}</Text></TouchableOpacity>);
            })}
            {selected !== null && (
              <View style={{ backgroundColor: correct ? '#26C28118' : '#FF4B4B18', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: correct ? C.green : C.red, marginTop: 8 }}>
                <Text style={{ fontWeight: '800', color: correct ? C.green : C.red, marginBottom: 6 }}>{correct ? `✅ Correct! +${xpPer} XP` : '❌ Not quite...'}</Text>
                <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20 }}>{q.explain}</Text>
                <TouchableOpacity onPress={nextQuestion} style={{ backgroundColor: correct ? C.green : C.red, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 14 }}>
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{quizIdx < lesson.quiz.length - 1 ? 'NEXT →' : 'FINISH →'}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        {phase === 'done' && (
          <View style={{ alignItems: 'center', gap: 20, marginTop: 20 }}>
            <Text style={{ fontSize: 90 }}>🌟</Text>
            <Text style={{ fontSize: 30, fontWeight: '900', color: C.yellow }}>🎉 Lesson Complete!</Text>
            <Text style={{ color: C.muted }}>{lesson.title}</Text>
            <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
              {[{ label: 'Score', value: `${score}/${lesson.quiz.length}`, icon: '🎯' }, { label: 'XP Earned', value: `+${score * xpPer}`, icon: '⚡' }].map(s => (
                <View key={s.label} style={{ flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: C.border }}>
                  <Text style={{ fontSize: 28 }}>{s.icon}</Text>
                  <Text style={{ fontSize: 24, fontWeight: '900', color: C.blue }}>{s.value}</Text>
                  <Text style={{ fontSize: 12, color: C.muted }}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </FadeInView>
  );
}

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [achievements, setAchievements] = useState<Record<string, boolean>>({});
  const [trades, setTrades] = useState<any[]>([]);
  const [username, setUsername] = useState('');
  const [savedBalance, setSavedBalance] = useState('');
  const [isPremium, setIsPremium] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [showFreezeModal, setShowFreezeModal] = useState(false);
  const [challengeStreak, setChallengeStreak] = useState(0);
  const [lastChallengeDate, setLastChallengeDate] = useState('');
  const [streakFreeze, setStreakFreeze] = useState(1);
  const [lastFreezeRefill, setLastFreezeRefill] = useState('');
  const [friendsCount, setFriendsCount] = useState(0);
  const [screen, setScreen] = useState<'home' | 'course' | 'lesson' | 'achievements' | 'settings' | 'journal' | 'leaderboard' | 'calculator' | 'profile' | 'friends'>('home');
  const [activeCourse, setActiveCourse] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [loaded, setLoaded] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [lastActiveDate, setLastActiveDate] = useState('');
  const [notifHour, setNotifHour] = useState(19);
  const [userGoal, setUserGoal] = useState('');
  const [userLevel, setUserLevel] = useState('');
  const [popupAchievement, setPopupAchievement] = useState<any>(null);
  const [pendingAchievements, setPendingAchievements] = useState<string[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadUserData(session.user.id);
      else setLoaded(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) loadUserData(session.user.id);
      else { setLoaded(true); resetState(); }
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadUserData = async (userId: string) => {
    try {
      const { data } = await supabase.from('users').select('*').eq('id', userId).single();
      if (data) {
        setXp(data.xp || 0);
        setStreak(data.streak || 0);
        setCompleted(data.completed || {});
        setAchievements(data.achievements || {});
        setTrades(data.trades || []);
        setUsername(data.username || '');
        setSavedBalance(data.balance || '');
        setLastActiveDate(data.last_active_date || '');
        setNotifHour(data.notif_hour || 19);
        setUserGoal(data.goal || '');
        setUserLevel(data.level || '');
        setIsPremium(data.is_premium || false);
        setChallengeStreak(data.challenge_streak || 0);
        setLastChallengeDate(data.last_challenge_date || '');
        setStreakFreeze(data.streak_freeze ?? 1);
        setLastFreezeRefill(data.last_freeze_refill || '');
        setFriendsCount(data.friends_count || 0);
        setOnboarded(!!(data.goal && data.level));
        const today = new Date().toDateString();
        if ((data.last_challenge_date || '') !== today) {
          setTimeout(() => setShowChallenge(true), 1000);
        }
      }
    } catch (e) { console.log('load error', e); }
    setLoaded(true);
  };

  const saveUserData = async (updates: any) => {
    if (!session) return;
    try { await supabase.from('users').upsert({ id: session.user.id, ...updates, updated_at: new Date().toISOString() }); }
    catch (e) { console.log('save error', e); }
  };

  const resetState = () => {
    setXp(0); setStreak(0); setCompleted({}); setAchievements({});
    setTrades([]); setUsername(''); setSavedBalance('');
    setLastActiveDate(''); setNotifHour(19);
    setUserGoal(''); setUserLevel(''); setOnboarded(false); setIsPremium(false);
    setChallengeStreak(0); setLastChallengeDate('');
    setStreakFreeze(1); setLastFreezeRefill(''); setFriendsCount(0);
  };

  useEffect(() => {
    const setupNotifications = async () => {
      try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') return;
        await Notifications.cancelAllScheduledNotificationsAsync();
        await Notifications.scheduleNotificationAsync({
          content: { title: '🔥 Don\'t break your streak!', body: 'Your daily TradeBud lesson is waiting. Keep the streak alive!', sound: true },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: notifHour, minute: 0 },
        });
      } catch (e) { console.log('notification error', e); }
    };
    setupNotifications();
  }, []);

  useEffect(() => {
    if (pendingAchievements.length > 0 && !popupAchievement) {
      const next = pendingAchievements[0];
      const a = ACHIEVEMENTS.find(a => a.id === next);
      setPopupAchievement(a);
      setPendingAchievements(p => p.slice(1));
    }
  }, [pendingAchievements, popupAchievement]);

  const checkAndApplyStreakFreeze = async (today: string): Promise<boolean> => {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (lastActiveDate !== today && lastActiveDate !== yesterday && lastActiveDate !== '') {
      const lastRefill = new Date(lastFreezeRefill || 0);
      const daysSinceRefill = Math.floor((Date.now() - lastRefill.getTime()) / 86400000);
      let currentFreeze = streakFreeze;
      if (daysSinceRefill >= 7 && streakFreeze === 0) {
        currentFreeze = 1;
        setStreakFreeze(1);
        setLastFreezeRefill(today);
      }
      if (currentFreeze > 0) {
        setStreakFreeze(0);
        await saveUserData({ streak_freeze: 0, last_freeze_refill: daysSinceRefill >= 7 ? today : lastFreezeRefill });
        return true;
      }
      return false;
    }
    if (streakFreeze === 0) {
      const lastRefill = new Date(lastFreezeRefill || 0);
      const daysSinceRefill = Math.floor((Date.now() - lastRefill.getTime()) / 86400000);
      if (daysSinceRefill >= 7) {
        setStreakFreeze(1);
        setLastFreezeRefill(today);
        await saveUserData({ streak_freeze: 1, last_freeze_refill: today });
      }
    }
    return false;
  };

  const handleOnboarded = async (goal: string, level: string) => {
    setOnboarded(true); setUserGoal(goal); setUserLevel(level);
    await saveUserData({ goal, level, xp, streak, completed, achievements, trades, username, balance: savedBalance, last_active_date: lastActiveDate, notif_hour: notifHour, is_premium: false, challenge_streak: 0, last_challenge_date: '', streak_freeze: 1, last_freeze_refill: '', friends_count: 0 });
  };

  const handleReset = async () => {
    await saveUserData({ xp: 0, streak: 0, completed: {}, achievements: {}, trades: [], username: '', balance: '', last_active_date: '', notif_hour: 19, goal: '', level: '', is_premium: false, challenge_streak: 0, last_challenge_date: '', streak_freeze: 1, last_freeze_refill: '', friends_count: 0 });
    resetState();
  };

  const handleSignOut = async () => { await supabase.auth.signOut(); };
  const handleUpgrade = () => { setShowPaywall(true); };
  const handlePurchase = async () => {
    Alert.alert('Coming Soon!', 'Payment processing will be live when TradeBud launches on the App Store. To test premium, go to Supabase and set is_premium = true for your user.', [{ text: 'OK', onPress: () => setShowPaywall(false) }]);
  };

  const handleChallengeComplete = async (xpEarned: number) => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const newChallengeStreak = lastChallengeDate === yesterday ? challengeStreak + 1 : 1;
    const newXp = xp + xpEarned;
    setXp(newXp);
    setChallengeStreak(newChallengeStreak);
    setLastChallengeDate(today);
    setShowChallenge(false);
    const newAchievements = { ...achievements };
    const unlocked = checkAchievements(newXp, streak, completed, newAchievements, trades.length, isPremium, newChallengeStreak, friendsCount);
    unlocked.forEach(id => { newAchievements[id] = true; });
    setAchievements(newAchievements);
    if (unlocked.length > 0) setPendingAchievements(unlocked);
    await saveUserData({ xp: newXp, challenge_streak: newChallengeStreak, last_challenge_date: today, achievements: newAchievements });
  };

  const handleChangeNotifHour = async (hour: number) => {
    setNotifHour(hour);
    await saveUserData({ notif_hour: hour });
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.scheduleNotificationAsync({
        content: { title: '🔥 Don\'t break your streak!', body: 'Your daily TradeBud lesson is waiting. Keep the streak alive!', sound: true },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: hour, minute: 0 },
      });
    } catch (e) { console.log('notif error', e); }
  };

  const handleAddTrade = async (trade: any) => {
    const newTrades = [...trades, trade];
    setTrades(newTrades);
    const newAchievements = { ...achievements };
    const unlocked = checkAchievements(xp, streak, completed, newAchievements, newTrades.length, isPremium, challengeStreak, friendsCount);
    unlocked.forEach(id => { newAchievements[id] = true; });
    setAchievements(newAchievements);
    if (unlocked.length > 0) setPendingAchievements(unlocked);
    await saveUserData({ trades: newTrades, achievements: newAchievements });
  };

  const handleDeleteTrade = async (id: string) => {
    const newTrades = trades.filter(trade => trade.id !== id);
    setTrades(newTrades);
    await saveUserData({ trades: newTrades });
  };

  const handleComplete = async (xpEarned: number, perfect: boolean) => {
    const newXp = xp + xpEarned;
    const today = new Date().toDateString();
    const frozeStreak = await checkAndApplyStreakFreeze(today);
    const newStreak = lastActiveDate === today ? streak : frozeStreak ? streak : streak + 1;
    const newCompleted = { ...completed, [activeLesson.id]: true };
    setXp(newXp); setStreak(newStreak); setCompleted(newCompleted); setLastActiveDate(today);
    const newAchievements = { ...achievements };
    if (perfect && !achievements['perfect_score']) newAchievements['perfect_score'] = true;
    const unlocked = checkAchievements(newXp, newStreak, newCompleted, newAchievements, trades.length, isPremium, challengeStreak, friendsCount, frozeStreak);
    unlocked.forEach(id => { newAchievements[id] = true; });
    setAchievements(newAchievements);
    if (unlocked.length > 0) setPendingAchievements(unlocked);
    if (frozeStreak) {
      Alert.alert('🛡️ Streak Saved!', 'You missed a day but your streak freeze protected you! Streak kept intact.');
    }
    await saveUserData({ xp: newXp, streak: newStreak, completed: newCompleted, achievements: newAchievements, last_active_date: today, streak_freeze: frozeStreak ? 0 : streakFreeze });
    setScreen('course');
    setActiveLesson(null);
  };

  if (!loaded) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 60 }}>🕯️</Text>
        <Text style={{ color: C.muted, marginTop: 12, fontWeight: '700' }}>Loading TradeBud...</Text>
      </View>
    );
  }

  if (!session) return <AuthScreen onAuth={() => {}} />;
  if (!onboarded) return <OnboardingScreen onComplete={handleOnboarded} />;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {showChallenge && <DailyChallengeModal onClose={() => setShowChallenge(false)} onComplete={handleChallengeComplete} isPremium={isPremium} lastChallengeDate={lastChallengeDate} challengeStreak={challengeStreak} />}
      {showPaywall && <PaywallScreen onClose={() => setShowPaywall(false)} onUpgrade={handlePurchase} />}
      {showFreezeModal && <StreakFreezeModal onClose={() => setShowFreezeModal(false)} streakFreeze={streakFreeze} lastFreezeRefill={lastFreezeRefill} />}
      {popupAchievement && <AchievementPopup achievement={popupAchievement} onClose={() => setPopupAchievement(null)} />}
      <View style={{ backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.border, paddingTop: 50, paddingHorizontal: 20, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {screen !== 'home' && (<TouchableOpacity onPress={() => setScreen(screen === 'lesson' ? 'course' : 'home')}><Text style={{ color: C.muted, fontSize: 22 }}>‹</Text></TouchableOpacity>)}
          <AnimatedXPBar xp={xp} />
          <PulseStreak streak={streak} hasFreeze={streakFreeze > 0} />
        </View>
      </View>
      {screen === 'home' && <HomeScreen xp={xp} streak={streak} completed={completed} achievements={achievements} trades={trades} isPremium={isPremium} challengeStreak={challengeStreak} lastChallengeDate={lastChallengeDate} streakFreeze={streakFreeze} friendsCount={friendsCount} onSelect={(c: any) => { setActiveCourse(c); setScreen('course'); }} onAchievements={() => setScreen('achievements')} onSettings={() => setScreen('settings')} onJournal={() => setScreen('journal')} onLeaderboard={() => setScreen('leaderboard')} onCalculator={() => setScreen('calculator')} onUpgrade={handleUpgrade} onProfile={() => setScreen('profile')} onChallenge={() => setShowChallenge(true)} onFriends={() => setScreen('friends')} />}
      {screen === 'profile' && <ProfileScreen onBack={() => setScreen('home')} xp={xp} streak={streak} trades={trades} achievements={achievements} completed={completed} username={username} email={session?.user?.email} isPremium={isPremium} session={session} challengeStreak={challengeStreak} streakFreeze={streakFreeze} lastFreezeRefill={lastFreezeRefill} onShowFreeze={() => setShowFreezeModal(true)} friendsCount={friendsCount} />}
      {screen === 'achievements' && <AchievementsScreen achievements={achievements} onBack={() => setScreen('home')} />}
      {screen === 'settings' && <SettingsScreen onBack={() => setScreen('home')} onReset={handleReset} onSignOut={handleSignOut} notifHour={notifHour} onChangeNotifHour={handleChangeNotifHour} goal={userGoal} level={userLevel} email={session?.user?.email} isPremium={isPremium} onUpgrade={handleUpgrade} />}
      {screen === 'journal' && <JournalScreen trades={trades} onAdd={handleAddTrade} onDelete={handleDeleteTrade} onBack={() => setScreen('home')} />}
      {screen === 'leaderboard' && <LeaderboardScreen onBack={() => setScreen('home')} xp={xp} streak={streak} completed={completed} username={username} onSetUsername={async (n: string) => { setUsername(n); await saveUserData({ username: n }); }} />}
      {screen === 'calculator' && <RiskCalculatorScreen onBack={() => setScreen('home')} savedBalance={savedBalance} onSaveBalance={async (b: string) => { setSavedBalance(b); await saveUserData({ balance: b }); }} />}
      {screen === 'friends' && <FriendsScreen onBack={() => setScreen('home')} session={session} username={username} xp={xp} streak={streak} isPremium={isPremium} />}
      {screen === 'course' && activeCourse && <CourseMap course={activeCourse} completed={completed} isPremium={isPremium} onUpgrade={handleUpgrade} onLesson={(l: any) => { setActiveLesson(l); setScreen('lesson'); }} onBack={() => setScreen('home')} />}
      {screen === 'lesson' && activeLesson && <LessonScreen lesson={activeLesson} onComplete={handleComplete} onBack={() => setScreen('course')} />}
    </View>
  );
}