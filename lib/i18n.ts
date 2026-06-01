// Simple i18n implementation based on browser language
import React from 'react';

export type Language = 'ja' | 'en' | 'ko' | 'zh-CN' | 'zh-TW' | 'fr' | 'de' | 'es' | 'pt' | 'ru';

export const translations = {
  ja: {
    // Header
    'nav.home': 'ホーム',
    'nav.games': 'ゲーム検索',
    'nav.posts': '投稿',
    'nav.trending': 'トレンド',
    'nav.profile': 'プロフィール',
    'nav.settings': '設定',
    'nav.admin': '管理画面',
    'nav.logout': 'ログアウト',
    'nav.login': 'ログイン',

    // Settings
    'settings.title': '設定',
    'settings.profile': 'プロフィール',
    'settings.displayName': '表示名',
    'settings.email': 'メールアドレス',
    'settings.updateProfile': 'プロフィールを更新',
    'settings.language': '言語',
    'settings.languageDesc': '表示言語を選択',
    'settings.notifications': '通知設定',
    'settings.likeNotifications': 'いいね通知',
    'settings.likeNotificationsDesc': '投稿にいいねがついた時に通知',
    'settings.systemNotifications': '運営からの通知',
    'settings.systemNotificationsDesc': '重要なお知らせを受け取る',
    'settings.privacy': 'プライバシーとセキュリティ',
    'settings.privacyPolicy': 'プライバシーポリシー',
    'settings.privacyPolicyDesc': 'データの取り扱いについて',
    'settings.termsOfService': '利用規約',
    'settings.termsOfServiceDesc': 'サービス利用のルール',
    'settings.support': 'サポート',
    'settings.about': 'アプリについて',
    'settings.aboutDesc': 'バージョン情報と詳細',
    'settings.contact': 'お問い合わせ',
    'settings.contactDesc': '質問やフィードバックを送信',
    'settings.dangerZone': '危険な操作',
    'settings.logout': 'ログアウト',
    'settings.deleteAccount': 'アカウントを削除',
    'settings.deleteAccountDesc': 'アカウントを削除すると、すべてのデータが完全に削除されます。この操作は取り消せません。',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Steamのゲーム同接数をリアルタイムで検索し、\nコミュニティでゲームの推薦を共有しよう',
    'home.searchGames': 'ゲームを検索',
    'home.viewPosts': '投稿を見る',
    'home.features.title': '主な機能',
    'home.features.stats': 'リアルタイム統計',
    'home.features.statsDesc': 'Steamのゲーム同接数をリアルタイムで確認。トレンドのゲームをいち早く発見できます。',
    'home.features.recommendations': 'ゲーム推薦',
    'home.features.recommendationsDesc': 'お気に入りのゲームを投稿して、コミュニティと共有。いいね機能でお互いの推薦を評価できます。',
    'home.features.social': 'ソーシャル機能',
    'home.features.socialDesc': '他のゲーマーをフォローして、Twitterへの自動シェア機能でお気に入りの投稿を簡単に共有。',
    'home.cta.title': '今すぐ始めよう',
    'home.cta.subtitle': '無料でアカウントを作成して、ゲームコミュニティに参加しましょう',
    'home.cta.button': '無料で始める',

    // Buttons
    'button.post': '投稿する',
    'button.storePage': 'ストアページ',
    'button.cancel': 'キャンセル',
    'button.save': '保存',
    'button.delete': '削除',
    'button.send': '送信',
    'button.submit': '送信',
    'button.loadMore': 'もっと読み込む',
    'button.loading': '読み込み中...',
    'button.collapse': '折りたたむ',
    'button.showMore': 'もっと見る',

    // Post
    'post.players': 'プレイヤー',
    'post.peak': 'ピーク',
    'post.likes': 'いいね',

    // Create Post Modal
    'createPost.title': '投稿を作成',
    'createPost.gameTitle': 'の投稿を作成',
    'createPost.titleLabel': 'タイトル',
    'createPost.titlePlaceholder': 'この投稿のタイトルを入力...',
    'createPost.titleRequired': 'タイトルは必須です',
    'createPost.titleMaxLength': 'タイトルは100文字以内で入力してください',
    'createPost.rating': '評価',
    'createPost.contentLabel': '内容',
    'createPost.contentPlaceholder': 'このゲームについてのレビューや感想を書いてください...',
    'createPost.contentRequired': '内容は必須です',
    'createPost.contentMaxLength': '内容は2000文字以内で入力してください',
    'createPost.tags': 'タグ',
    'createPost.tagsPlaceholder': 'タグを入力してEnter（最大10個）',
    'createPost.anonymous': '匿名で投稿',
    'createPost.anonymousName': '匿名名',
    'createPost.anonymousNamePlaceholder': '表示名（省略可）',
    'createPost.creating': '投稿中...',
    'createPost.success': '投稿を作成しました！',
    'createPost.error': '投稿の作成に失敗しました',

    // Contact Page
    'contact.title': 'お問い合わせ',
    'contact.formTitle': 'お問い合わせフォーム',
    'contact.description': 'ご質問、ご意見、バグ報告など、お気軽にお問い合わせください。通常、2-3営業日以内にご返信いたします。',
    'contact.successMessage': 'お問い合わせを受け付けました。ご連絡ありがとうございます。',
    'contact.successToast': 'お問い合わせを送信しました',
    'contact.errorMessage': 'お問い合わせの送信に失敗しました',
    'contact.name': 'お名前',
    'contact.namePlaceholder': '山田 太郎',
    'contact.nameRequired': '名前は必須です',
    'contact.email': 'メールアドレス',
    'contact.emailPlaceholder': 'example@email.com',
    'contact.emailInvalid': '有効なメールアドレスを入力してください',
    'contact.subject': '件名',
    'contact.subjectPlaceholder': 'お問い合わせの件名',
    'contact.subjectRequired': '件名は必須です',
    'contact.message': 'メッセージ',
    'contact.messagePlaceholder': 'お問い合わせ内容をご記入ください',
    'contact.messageRequired': 'メッセージは10文字以上で入力してください',
    'contact.faqTitle': 'よくある質問',
    'contact.faq1Q': 'Q. アカウントを削除するには？',
    'contact.faq1A': 'A. 設定ページから「アカウントを削除」ボタンをクリックしてください。',
    'contact.faq2Q': 'Q. パスワードを忘れた場合は？',
    'contact.faq2A': 'A. 当サービスではソーシャルログイン（Google、Twitter）を使用しているため、パスワードの管理は不要です。',
    'contact.faq3Q': 'Q. 不適切な投稿を見つけた場合は？',
    'contact.faq3A': 'A. 投稿の右上にあるメニューから「通報」を選択してください。',
    'contact.faq4Q': 'Q. ゲーム情報が間違っている場合は？',
    'contact.faq4A': 'A. ゲーム情報はSteam APIから自動取得しています。修正が必要な場合はお問い合わせください。',
    'contact.otherMethods': 'その他の連絡方法',
    'contact.twitter': 'Twitter',
    'contact.emailAddress': 'メールアドレス',

    // Games Page
    'games.title': 'ゲーム検索',
    'games.subtitle': 'Steamのゲームを検索して、リアルタイムの同接数を確認しよう',
    'games.searchPlaceholder': 'ゲーム名で検索...',
    'games.searchResults': '検索結果',
    'games.searching': '検索中...',
    'games.noResults': '検索結果が見つかりませんでした',
    'games.trending': 'トレンドゲーム',
    'games.price': '価格',
    'games.free': '無料',
    'games.currentPlayers': '現在のプレイヤー',

    // Game Detail
    'gameDetail.description': '説明',
    'gameDetail.developer': '開発元',
    'gameDetail.publisher': 'パブリッシャー',
    'gameDetail.releaseDate': 'リリース日',
    'gameDetail.genres': 'ジャンル',
    'gameDetail.stats': '統計情報',
    'gameDetail.reviews': 'レビュー',
    'gameDetail.communityReviews': 'コミュニティレビュー',
    'gameDetail.steamReviews': 'Steamストアレビュー',
    'gameDetail.noReviews': 'レビューがありません',
    'gameDetail.writeReview': 'レビューを書く',
    'gameDetail.priceHistory': '価格履歴',
    'gameDetail.chartPlaceholder': '価格履歴グラフ',

    // Reviews
    'reviews.positive': '好評なレビュー',
    'reviews.negative': '不評なレビュー',
    'reviews.recommended': 'おすすめ',
    'reviews.notRecommended': 'おすすめしない',
    'reviews.noSteamReviews': 'Steamストアレビューがありません',
    'reviews.fromSteam': 'これらのレビューはSteam ストアから取得されています',
    'reviews.filteredByLanguage': 'お使いの言語設定に基づいてフィルタリングされています',
    'reviews.postedOn': '投稿日',
    'reviews.updated': '更新済み',
    'reviews.playtime': 'プレイ時間',
    'reviews.minutes': '分',
    'reviews.hours': '時間',

    // Notifications
    'notifications.title': '通知',
    'notifications.markAllRead': 'すべて既読',
    'notifications.empty': '通知はありません',

    // Error Messages
    'error.generic': 'エラーが発生しました',
    'error.network': 'ネットワークエラーが発生しました',
    'error.unauthorized': '認証が必要です',
    'error.forbidden': 'アクセス権限がありません',
    'error.notFound': 'ページが見つかりません',
    'error.serverError': 'サーバーエラーが発生しました',
    'error.tooManyRequests': 'リクエストが多すぎます。しばらく待ってから再試行してください',

    // Success Messages
    'success.saved': '保存しました',
    'success.deleted': '削除しました',
    'success.updated': '更新しました',
    'success.created': '作成しました',

    // Common
    'common.loading': '読み込み中...',
    'common.search': '検索',
    'common.filter': 'フィルター',
    'common.sort': '並び替え',
    'common.yes': 'はい',
    'common.no': 'いいえ',
    'common.ok': 'OK',
    'common.confirm': '確認',
    'common.close': '閉じる',
    'common.back': '戻る',
    'common.next': '次へ',
    'common.previous': '前へ',
    'common.or': 'または',

    // Footer
    'footer.about': 'このサイトについて',
    'footer.terms': '利用規約',
    'footer.privacy': 'プライバシーポリシー',
    'footer.contact': 'お問い合わせ',
  },
  en: {
    // Header
    'nav.home': 'Home',
    'nav.games': 'Browse Games',
    'nav.posts': 'Posts',
    'nav.trending': 'Trending',
    'nav.profile': 'Profile',
    'nav.settings': 'Settings',
    'nav.admin': 'Admin',
    'nav.logout': 'Logout',
    'nav.login': 'Login',

    // Settings
    'settings.title': 'Settings',
    'settings.profile': 'Profile',
    'settings.displayName': 'Display Name',
    'settings.email': 'Email Address',
    'settings.updateProfile': 'Update Profile',
    'settings.language': 'Language',
    'settings.languageDesc': 'Select display language',
    'settings.notifications': 'Notifications',
    'settings.likeNotifications': 'Like Notifications',
    'settings.likeNotificationsDesc': 'Notify when posts receive likes',
    'settings.systemNotifications': 'System Notifications',
    'settings.systemNotificationsDesc': 'Receive important announcements',
    'settings.privacy': 'Privacy & Security',
    'settings.privacyPolicy': 'Privacy Policy',
    'settings.privacyPolicyDesc': 'How we handle your data',
    'settings.termsOfService': 'Terms of Service',
    'settings.termsOfServiceDesc': 'Service usage rules',
    'settings.support': 'Support',
    'settings.about': 'About App',
    'settings.aboutDesc': 'Version info and details',
    'settings.contact': 'Contact',
    'settings.contactDesc': 'Send questions or feedback',
    'settings.dangerZone': 'Danger Zone',
    'settings.logout': 'Logout',
    'settings.deleteAccount': 'Delete Account',
    'settings.deleteAccountDesc': 'Deleting your account will permanently remove all data. This cannot be undone.',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Search real-time player counts for Steam games,\nand share game recommendations with the community',
    'home.searchGames': 'Search Games',
    'home.viewPosts': 'View Posts',
    'home.features.title': 'Key Features',
    'home.features.stats': 'Real-time Statistics',
    'home.features.statsDesc': 'Check real-time concurrent player counts for Steam games. Discover trending games early.',
    'home.features.recommendations': 'Game Recommendations',
    'home.features.recommendationsDesc': 'Post your favorite games and share with the community. Rate each other\'s recommendations with likes.',
    'home.features.social': 'Social Features',
    'home.features.socialDesc': 'Follow other gamers and easily share your favorite posts with automatic Twitter sharing.',
    'home.cta.title': 'Get Started Now',
    'home.cta.subtitle': 'Create a free account and join the gaming community',
    'home.cta.button': 'Start Free',

    // Buttons
    'button.post': 'Post',
    'button.storePage': 'Store Page',
    'button.cancel': 'Cancel',
    'button.save': 'Save',
    'button.delete': 'Delete',
    'button.send': 'Send',
    'button.submit': 'Submit',
    'button.loadMore': 'Load More',
    'button.loading': 'Loading...',
    'button.collapse': 'Collapse',
    'button.showMore': 'Show More',

    // Post
    'post.players': 'Players',
    'post.peak': 'Peak',
    'post.likes': 'Likes',

    // Create Post Modal
    'createPost.title': 'Create Post',
    'createPost.gameTitle': ' Post',
    'createPost.titleLabel': 'Title',
    'createPost.titlePlaceholder': 'Enter post title...',
    'createPost.titleRequired': 'Title is required',
    'createPost.titleMaxLength': 'Title must be 100 characters or less',
    'createPost.rating': 'Rating',
    'createPost.contentLabel': 'Content',
    'createPost.contentPlaceholder': 'Write your review or thoughts about this game...',
    'createPost.contentRequired': 'Content is required',
    'createPost.contentMaxLength': 'Content must be 2000 characters or less',
    'createPost.tags': 'Tags',
    'createPost.tagsPlaceholder': 'Enter tags and press Enter (max 10)',
    'createPost.anonymous': 'Post anonymously',
    'createPost.anonymousName': 'Anonymous Name',
    'createPost.anonymousNamePlaceholder': 'Display name (optional)',
    'createPost.creating': 'Creating...',
    'createPost.success': 'Post created!',
    'createPost.error': 'Failed to create post',

    // Contact Page
    'contact.title': 'Contact Us',
    'contact.formTitle': 'Contact Form',
    'contact.description': 'Feel free to contact us with questions, feedback, or bug reports. We typically respond within 2-3 business days.',
    'contact.successMessage': 'Your message has been received. Thank you for contacting us.',
    'contact.successToast': 'Message sent successfully',
    'contact.errorMessage': 'Failed to send message',
    'contact.name': 'Name',
    'contact.namePlaceholder': 'John Doe',
    'contact.nameRequired': 'Name is required',
    'contact.email': 'Email',
    'contact.emailPlaceholder': 'example@email.com',
    'contact.emailInvalid': 'Please enter a valid email address',
    'contact.subject': 'Subject',
    'contact.subjectPlaceholder': 'Subject of your inquiry',
    'contact.subjectRequired': 'Subject is required',
    'contact.message': 'Message',
    'contact.messagePlaceholder': 'Please describe your inquiry',
    'contact.messageRequired': 'Message must be at least 10 characters',
    'contact.faqTitle': 'Frequently Asked Questions',
    'contact.faq1Q': 'Q. How do I delete my account?',
    'contact.faq1A': 'A. Click the "Delete Account" button in Settings.',
    'contact.faq2Q': 'Q. What if I forget my password?',
    'contact.faq2A': 'A. We use social login (Google, Twitter), so no password management is required.',
    'contact.faq3Q': 'Q. What should I do if I find inappropriate content?',
    'contact.faq3A': 'A. Select "Report" from the menu at the top right of the post.',
    'contact.faq4Q': 'Q. What if game information is incorrect?',
    'contact.faq4A': 'A. Game information is automatically fetched from the Steam API. Please contact us if corrections are needed.',
    'contact.otherMethods': 'Other Contact Methods',
    'contact.twitter': 'Twitter',
    'contact.emailAddress': 'Email Address',

    // Games Page
    'games.title': 'Browse Games',
    'games.subtitle': 'Search Steam games and check real-time player counts',
    'games.searchPlaceholder': 'Search by game name...',
    'games.searchResults': 'Search Results',
    'games.searching': 'Searching...',
    'games.noResults': 'No results found',
    'games.trending': 'Trending Games',
    'games.price': 'Price',
    'games.free': 'Free',
    'games.currentPlayers': 'Current Players',

    // Game Detail
    'gameDetail.description': 'Description',
    'gameDetail.developer': 'Developer',
    'gameDetail.publisher': 'Publisher',
    'gameDetail.releaseDate': 'Release Date',
    'gameDetail.genres': 'Genres',
    'gameDetail.stats': 'Statistics',
    'gameDetail.reviews': 'Reviews',
    'gameDetail.communityReviews': 'Community Reviews',
    'gameDetail.steamReviews': 'Steam Store Reviews',
    'gameDetail.noReviews': 'No reviews yet',
    'gameDetail.writeReview': 'Write a Review',
    'gameDetail.priceHistory': 'Price History',
    'gameDetail.chartPlaceholder': 'Price History Chart',

    // Reviews
    'reviews.positive': 'Positive Reviews',
    'reviews.negative': 'Negative Reviews',
    'reviews.recommended': 'Recommended',
    'reviews.notRecommended': 'Not Recommended',
    'reviews.noSteamReviews': 'No Steam store reviews available',
    'reviews.fromSteam': 'These reviews are from the Steam Store',
    'reviews.filteredByLanguage': 'Filtered based on your language settings',
    'reviews.postedOn': 'Posted on',
    'reviews.updated': 'Updated',
    'reviews.playtime': 'Playtime',
    'reviews.minutes': 'minutes',
    'reviews.hours': 'hours',

    // Notifications
    'notifications.title': 'Notifications',
    'notifications.markAllRead': 'Mark all as read',
    'notifications.empty': 'No notifications',

    // Error Messages
    'error.generic': 'An error occurred',
    'error.network': 'Network error occurred',
    'error.unauthorized': 'Authentication required',
    'error.forbidden': 'Access denied',
    'error.notFound': 'Page not found',
    'error.serverError': 'Server error occurred',
    'error.tooManyRequests': 'Too many requests. Please wait and try again',

    // Success Messages
    'success.saved': 'Saved',
    'success.deleted': 'Deleted',
    'success.updated': 'Updated',
    'success.created': 'Created',

    // Common
    'common.loading': 'Loading...',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.sort': 'Sort',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.ok': 'OK',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.or': 'Or',

    // Footer
    'footer.about': 'About',
    'footer.terms': 'Terms of Service',
    'footer.privacy': 'Privacy Policy',
    'footer.contact': 'Contact',
  },
  ko: {
    // Header
    'nav.home': '홈',
    'nav.games': '게임 검색',
    'nav.posts': '게시물',
    'nav.trending': '트렌드',
    'nav.profile': '프로필',
    'nav.settings': '설정',
    'nav.admin': '관리',
    'nav.logout': '로그아웃',
    'nav.login': '로그인',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Steam 게임의 실시간 동접자 수를 검색하고,\n커뮤니티와 게임 추천을 공유하세요',
    'home.searchGames': '게임 검색',
    'home.viewPosts': '게시물 보기',
    'home.features.title': '주요 기능',
    'home.features.stats': '실시간 통계',
    'home.features.statsDesc': 'Steam 게임의 실시간 동접자 수를 확인하세요. 트렌딩 게임을 빠르게 발견할 수 있습니다.',
    'home.features.recommendations': '게임 추천',
    'home.features.recommendationsDesc': '좋아하는 게임을 게시하고 커뮤니티와 공유하세요. 좋아요로 서로의 추천을 평가하세요.',
    'home.features.social': '소셜 기능',
    'home.features.socialDesc': '다른 게이머를 팔로우하고 트위터 자동 공유 기능으로 좋아하는 게시물을 쉽게 공유하세요.',
    'home.cta.title': '지금 시작하기',
    'home.cta.subtitle': '무료로 계정을 만들고 게임 커뮤니티에 참여하세요',
    'home.cta.button': '무료 시작',

    // Buttons
    'button.post': '게시',
    'button.storePage': '스토어 페이지',
    'button.cancel': '취소',
    'button.save': '저장',
    'button.delete': '삭제',

    // Post
    'post.players': '플레이어',
    'post.peak': '피크',
    'post.likes': '좋아요',

    // Notifications
    'notifications.title': '알림',
    'notifications.markAllRead': '모두 읽음으로 표시',
    'notifications.empty': '알림이 없습니다',

    // Footer
    'footer.about': '소개',
    'footer.terms': '이용약관',
    'footer.privacy': '개인정보처리방침',
    'footer.contact': '문의하기',
  },
  'zh-CN': {
    // Header
    'nav.home': '主页',
    // Header
    'nav.games': '游戏搜索',
    'nav.posts': '帖子',
    'nav.trending': '热门',
    'nav.profile': '个人资料',
    'nav.settings': '设置',
    'nav.admin': '管理',
    'nav.logout': '登出',
    'nav.login': '登录',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': '实时搜索Steam游戏的在线人数，\n与社区分享游戏推荐',
    'home.searchGames': '搜索游戏',
    'home.viewPosts': '查看帖子',
    'home.features.title': '主要功能',
    'home.features.stats': '实时统计',
    'home.features.statsDesc': '查看Steam游戏的实时在线人数。快速发现热门游戏。',
    'home.features.recommendations': '游戏推荐',
    'home.features.recommendationsDesc': '发布您喜欢的游戏并与社区分享。用点赞评价彼此的推荐。',
    'home.features.social': '社交功能',
    'home.features.socialDesc': '关注其他玩家，通过Twitter自动分享功能轻松分享您喜欢的帖子。',
    'home.cta.title': '立即开始',
    'home.cta.subtitle': '免费创建账户并加入游戏社区',
    'home.cta.button': '免费开始',

    // Buttons
    'button.post': '发布',
    'button.storePage': '商店页面',
    'button.cancel': '取消',
    'button.save': '保存',
    'button.delete': '删除',

    // Post
    'post.players': '玩家',
    'post.peak': '峰值',
    'post.likes': '点赞',

    // Notifications
    'notifications.title': '通知',
    'notifications.markAllRead': '全部标记为已读',
    'notifications.empty': '没有通知',

    // Footer
    'footer.about': '关于',
    'footer.terms': '服务条款',
    'footer.privacy': '隐私政策',
    'footer.contact': '联系我们',
  },
  'zh-TW': {
    // Header
    'nav.home': '首頁',
    // Header
    'nav.games': '遊戲搜尋',
    'nav.posts': '貼文',
    'nav.trending': '熱門',
    'nav.profile': '個人資料',
    'nav.settings': '設定',
    'nav.admin': '管理',
    'nav.logout': '登出',
    'nav.login': '登入',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': '即時搜尋Steam和Itch.io遊戲的線上人數，\n與社群分享遊戲推薦',
    'home.searchGames': '搜尋遊戲',
    'home.viewPosts': '查看貼文',
    'home.features.title': '主要功能',
    'home.features.stats': '即時統計',
    'home.features.statsDesc': '查看Steam和Itch.io遊戲的即時線上人數。快速發現熱門遊戲。',
    'home.features.recommendations': '遊戲推薦',
    'home.features.recommendationsDesc': '發布您喜歡的遊戲並與社群分享。用按讚評價彼此的推薦。',
    'home.features.social': '社交功能',
    'home.features.socialDesc': '追蹤其他玩家，透過Twitter自動分享功能輕鬆分享您喜歡的貼文。',
    'home.cta.title': '立即開始',
    'home.cta.subtitle': '免費建立帳戶並加入遊戲社群',
    'home.cta.button': '免費開始',

    // Buttons
    'button.post': '發布',
    'button.storePage': '商店頁面',
    'button.cancel': '取消',
    'button.save': '儲存',
    'button.delete': '刪除',

    // Post
    'post.players': '玩家',
    'post.peak': '峰值',
    'post.likes': '按讚',

    // Notifications
    'notifications.title': '通知',
    'notifications.markAllRead': '全部標記為已讀',
    'notifications.empty': '沒有通知',

    // Footer
    'footer.about': '關於',
    'footer.terms': '服務條款',
    'footer.privacy': '隱私權政策',
    'footer.contact': '聯絡我們',
  },
  fr: {
    // Header
    'nav.games': 'Rechercher',
    'nav.posts': 'Publications',
    'nav.trending': 'Tendances',
    'nav.profile': 'Profil',
    'nav.settings': 'Paramètres',
    'nav.admin': 'Admin',
    'nav.logout': 'Déconnexion',
    'nav.login': 'Connexion',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Recherchez le nombre de joueurs en temps réel pour Steam et Itch.io,\net partagez vos recommandations avec la communauté',
    'home.searchGames': 'Rechercher',
    'home.viewPosts': 'Voir les publications',
    'home.features.title': 'Fonctionnalités',
    'home.features.stats': 'Statistiques en temps réel',
    'home.features.statsDesc': 'Vérifiez le nombre de joueurs simultanés en temps réel pour Steam et Itch.io. Découvrez les jeux tendances.',
    'home.features.recommendations': 'Recommandations',
    'home.features.recommendationsDesc': 'Publiez vos jeux préférés et partagez avec la communauté. Évaluez les recommandations avec des likes.',
    'home.features.social': 'Fonctions sociales',
    'home.features.socialDesc': 'Suivez d\'autres joueurs et partagez facilement vos publications préférées avec le partage automatique Twitter.',
    'home.cta.title': 'Commencez maintenant',
    'home.cta.subtitle': 'Créez un compte gratuit et rejoignez la communauté',
    'home.cta.button': 'Commencer gratuitement',

    // Buttons
    'button.post': 'Publier',
    'button.storePage': 'Page du magasin',
    'button.cancel': 'Annuler',
    'button.save': 'Sauvegarder',
    'button.delete': 'Supprimer',

    // Post
    'post.players': 'Joueurs',
    'post.peak': 'Pic',
    'post.likes': 'J\'aime',

    // Notifications
    'notifications.title': 'Notifications',
    'notifications.markAllRead': 'Tout marquer comme lu',
    'notifications.empty': 'Aucune notification',

    // Footer
    'footer.about': 'À propos',
    'footer.terms': 'Conditions d\'utilisation',
    'footer.privacy': 'Politique de confidentialité',
    'footer.contact': 'Contact',
  },
  de: {
    // Header
    'nav.games': 'Spiele suchen',
    'nav.posts': 'Beiträge',
    'nav.trending': 'Trends',
    'nav.profile': 'Profil',
    'nav.settings': 'Einstellungen',
    'nav.admin': 'Admin',
    'nav.logout': 'Abmelden',
    'nav.login': 'Anmelden',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Durchsuchen Sie Echtzeit-Spielerzahlen für Steam und Itch.io,\nund teilen Sie Spielempfehlungen mit der Community',
    'home.searchGames': 'Spiele suchen',
    'home.viewPosts': 'Beiträge ansehen',
    'home.features.title': 'Hauptfunktionen',
    'home.features.stats': 'Echtzeit-Statistiken',
    'home.features.statsDesc': 'Überprüfen Sie die gleichzeitigen Spielerzahlen für Steam und Itch.io in Echtzeit. Entdecken Sie frühzeitig Trendspiele.',
    'home.features.recommendations': 'Spielempfehlungen',
    'home.features.recommendationsDesc': 'Veröffentlichen Sie Ihre Lieblingsspiele und teilen Sie sie mit der Community. Bewerten Sie gegenseitig Empfehlungen mit Likes.',
    'home.features.social': 'Soziale Funktionen',
    'home.features.socialDesc': 'Folgen Sie anderen Spielern und teilen Sie Ihre Lieblingsbeiträge einfach mit automatischem Twitter-Sharing.',
    'home.cta.title': 'Jetzt loslegen',
    'home.cta.subtitle': 'Erstellen Sie ein kostenloses Konto und treten Sie der Gaming-Community bei',
    'home.cta.button': 'Kostenlos starten',

    // Buttons
    'button.post': 'Posten',
    'button.storePage': 'Store-Seite',
    'button.cancel': 'Abbrechen',
    'button.save': 'Speichern',
    'button.delete': 'Löschen',

    // Post
    'post.players': 'Spieler',
    'post.peak': 'Spitze',
    'post.likes': 'Likes',

    // Notifications
    'notifications.title': 'Benachrichtigungen',
    'notifications.markAllRead': 'Alle als gelesen markieren',
    'notifications.empty': 'Keine Benachrichtigungen',

    // Footer
    'footer.about': 'Über',
    'footer.terms': 'Nutzungsbedingungen',
    'footer.privacy': 'Datenschutz',
    'footer.contact': 'Kontakt',
  },
  es: {
    // Header
    'nav.games': 'Buscar juegos',
    'nav.posts': 'Publicaciones',
    'nav.trending': 'Tendencias',
    'nav.profile': 'Perfil',
    'nav.settings': 'Configuración',
    'nav.admin': 'Admin',
    'nav.logout': 'Cerrar sesión',
    'nav.login': 'Iniciar sesión',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Busca el número de jugadores en tiempo real para Steam e Itch.io,\ny comparte recomendaciones de juegos con la comunidad',
    'home.searchGames': 'Buscar juegos',
    'home.viewPosts': 'Ver publicaciones',
    'home.features.title': 'Características principales',
    'home.features.stats': 'Estadísticas en tiempo real',
    'home.features.statsDesc': 'Consulta el número de jugadores simultáneos en tiempo real para Steam e Itch.io. Descubre juegos de tendencia temprano.',
    'home.features.recommendations': 'Recomendaciones de juegos',
    'home.features.recommendationsDesc': 'Publica tus juegos favoritos y compártelos con la comunidad. Califica las recomendaciones con me gusta.',
    'home.features.social': 'Funciones sociales',
    'home.features.socialDesc': 'Sigue a otros jugadores y comparte fácilmente tus publicaciones favoritas con compartir automático en Twitter.',
    'home.cta.title': 'Comienza ahora',
    'home.cta.subtitle': 'Crea una cuenta gratis y únete a la comunidad de jugadores',
    'home.cta.button': 'Comenzar gratis',

    // Buttons
    'button.post': 'Publicar',
    'button.storePage': 'Página de la tienda',
    'button.cancel': 'Cancelar',
    'button.save': 'Guardar',
    'button.delete': 'Eliminar',

    // Post
    'post.players': 'Jugadores',
    'post.peak': 'Pico',
    'post.likes': 'Me gusta',

    // Notifications
    'notifications.title': 'Notificaciones',
    'notifications.markAllRead': 'Marcar todo como leído',
    'notifications.empty': 'Sin notificaciones',

    // Footer
    'footer.about': 'Acerca de',
    'footer.terms': 'Términos de servicio',
    'footer.privacy': 'Política de privacidad',
    'footer.contact': 'Contacto',
  },
  pt: {
    // Header
    'nav.games': 'Pesquisar jogos',
    'nav.posts': 'Publicações',
    'nav.trending': 'Tendências',
    'nav.profile': 'Perfil',
    'nav.settings': 'Configurações',
    'nav.admin': 'Admin',
    'nav.logout': 'Sair',
    'nav.login': 'Entrar',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Pesquise o número de jogadores em tempo real para Steam e Itch.io,\ne compartilhe recomendações de jogos com a comunidade',
    'home.searchGames': 'Pesquisar jogos',
    'home.viewPosts': 'Ver publicações',
    'home.features.title': 'Recursos principais',
    'home.features.stats': 'Estatísticas em tempo real',
    'home.features.statsDesc': 'Verifique o número de jogadores simultâneos em tempo real para Steam e Itch.io. Descubra jogos em alta cedo.',
    'home.features.recommendations': 'Recomendações de jogos',
    'home.features.recommendationsDesc': 'Publique seus jogos favoritos e compartilhe com a comunidade. Avalie recomendações com curtidas.',
    'home.features.social': 'Recursos sociais',
    'home.features.socialDesc': 'Siga outros jogadores e compartilhe facilmente suas publicações favoritas com compartilhamento automático no Twitter.',
    'home.cta.title': 'Comece agora',
    'home.cta.subtitle': 'Crie uma conta gratuita e junte-se à comunidade de jogos',
    'home.cta.button': 'Começar grátis',

    // Buttons
    'button.post': 'Publicar',
    'button.storePage': 'Página da loja',
    'button.cancel': 'Cancelar',
    'button.save': 'Salvar',
    'button.delete': 'Excluir',

    // Post
    'post.players': 'Jogadores',
    'post.peak': 'Pico',
    'post.likes': 'Curtidas',

    // Notifications
    'notifications.title': 'Notificações',
    'notifications.markAllRead': 'Marcar tudo como lido',
    'notifications.empty': 'Sem notificações',

    // Footer
    'footer.about': 'Sobre',
    'footer.terms': 'Termos de serviço',
    'footer.privacy': 'Política de privacidade',
    'footer.contact': 'Contato',
  },
  ru: {
    // Header
    'nav.games': 'Поиск игр',
    'nav.posts': 'Посты',
    'nav.trending': 'Тренды',
    'nav.profile': 'Профиль',
    'nav.settings': 'Настройки',
    'nav.admin': 'Админ',
    'nav.logout': 'Выйти',
    'nav.login': 'Войти',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Поиск онлайн-игроков Steam и Itch.io в реальном времени,\nи делитесь рекомендациями игр с сообществом',
    'home.searchGames': 'Поиск игр',
    'home.viewPosts': 'Посмотреть посты',
    'home.features.title': 'Основные функции',
    'home.features.stats': 'Статистика в реальном времени',
    'home.features.statsDesc': 'Проверяйте количество одновременных игроков в Steam и Itch.io в реальном времени. Находите трендовые игры раньше всех.',
    'home.features.recommendations': 'Рекомендации игр',
    'home.features.recommendationsDesc': 'Публикуйте свои любимые игры и делитесь ими с сообществом. Оценивайте рекомендации лайками.',
    'home.features.social': 'Социальные функции',
    'home.features.socialDesc': 'Подписывайтесь на других игроков и легко делитесь любимыми постами с автоматическим постингом в Twitter.',
    'home.cta.title': 'Начать сейчас',
    'home.cta.subtitle': 'Создайте бесплатный аккаунт и присоединяйтесь к игровому сообществу',
    'home.cta.button': 'Начать бесплатно',

    // Buttons
    'button.post': 'Опубликовать',
    'button.storePage': 'Страница магазина',
    'button.cancel': 'Отмена',
    'button.save': 'Сохранить',
    'button.delete': 'Удалить',

    // Post
    'post.players': 'Игроки',
    'post.peak': 'Пик',
    'post.likes': 'Лайки',

    // Notifications
    'notifications.title': 'Уведомления',
    'notifications.markAllRead': 'Отметить все как прочитанное',
    'notifications.empty': 'Нет уведомлений',

    // Footer
    'footer.about': 'О нас',
    'footer.terms': 'Условия использования',
    'footer.privacy': 'Политика конфиденциальности',
    'footer.contact': 'Контакты',
  },
};

// Language names for display
export const languageNames: Record<Language, string> = {
  'ja': '日本語',
  'en': 'English',
  'ko': '한국어',
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  'fr': 'Français',
  'de': 'Deutsch',
  'es': 'Español',
  'pt': 'Português',
  'ru': 'Русский',
};

// Get saved language from localStorage
export function getSavedLanguage(): Language | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const saved = localStorage.getItem('language');
  if (saved && Object.keys(translations).includes(saved)) {
    return saved as Language;
  }

  return null;
}

// Save language to localStorage
export function saveLanguage(lang: Language): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', lang);
  }
}

// Get browser language
export function getBrowserLanguage(): Language {
  if (typeof window === 'undefined') {
    return 'ja'; // Default for SSR
  }

  // Check saved language first
  const saved = getSavedLanguage();
  if (saved) {
    return saved;
  }

  // Fallback to browser language
  const lang = navigator.language.toLowerCase();

  if (lang.startsWith('ja')) return 'ja';
  if (lang.startsWith('ko')) return 'ko';
  if (lang.startsWith('zh-cn')) return 'zh-CN';
  if (lang.startsWith('zh-tw') || lang.startsWith('zh-hk')) return 'zh-TW';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('de')) return 'de';
  if (lang.startsWith('es')) return 'es';
  if (lang.startsWith('pt')) return 'pt';
  if (lang.startsWith('ru')) return 'ru';
  if (lang.startsWith('en')) return 'en';

  return 'ja'; // Default fallback
}

// Translation function
export function t(key: string, lang?: Language): string {
  const language = lang || getBrowserLanguage();
  const translation = (translations[language] as any)?.[key];

  if (translation) {
    return translation;
  }

  // Fallback to English, then Japanese
  return (translations.en as any)?.[key] || (translations.ja as any)?.[key] || key;
}

// Hook for using translations in components
export function useTranslation() {
  const [lang, setLangState] = React.useState<Language>(getBrowserLanguage());

  // Listen to storage changes for language updates
  React.useEffect(() => {
    const handleStorageChange = () => {
      const newLang = getBrowserLanguage();
      setLangState(newLang);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('languagechange', handleStorageChange);

    // Also listen to custom event for same-tab updates
    const handleLanguageUpdate = ((e: CustomEvent<Language>) => {
      setLangState(e.detail);
    }) as EventListener;

    window.addEventListener('languageupdate', handleLanguageUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('languagechange', handleStorageChange);
      window.removeEventListener('languageupdate', handleLanguageUpdate);
    };
  }, []);

  const setLanguage = (newLang: Language) => {
    saveLanguage(newLang);
    setLangState(newLang);
    // Dispatch custom event for same-tab updates
    window.dispatchEvent(new CustomEvent('languageupdate', { detail: newLang }));
  };

  return {
    t: (key: string) => t(key, lang),
    lang,
    setLanguage,
  };
}
