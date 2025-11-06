// Simple i18n implementation based on browser language
import React from 'react';

export type Language = 'ja' | 'en' | 'ko' | 'zh-CN' | 'zh-TW' | 'fr' | 'de' | 'es' | 'pt' | 'ru';

export const translations = {
  ja: {
    // Header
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
    'home.subtitle': 'Steam、Itch.ioのゲーム同接数をリアルタイムで検索し、\nコミュニティでゲームの推薦を共有しよう',
    'home.searchGames': 'ゲームを検索',
    'home.viewPosts': '投稿を見る',
    'home.features.title': '主な機能',
    'home.features.stats': 'リアルタイム統計',
    'home.features.statsDesc': 'Steam、Itch.ioのゲーム同接数をリアルタイムで確認。トレンドのゲームをいち早く発見できます。',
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

    // Post
    'post.players': 'プレイヤー',
    'post.peak': 'ピーク',
    'post.likes': 'いいね',

    // Notifications
    'notifications.title': '通知',
    'notifications.markAllRead': 'すべて既読',
    'notifications.empty': '通知はありません',

    // Footer
    'footer.about': 'このサイトについて',
    'footer.terms': '利用規約',
    'footer.privacy': 'プライバシーポリシー',
    'footer.contact': 'お問い合わせ',
  },
  en: {
    // Header
    'nav.games': 'Browse Games',
    'nav.posts': 'Posts',
    'nav.trending': 'Trending',
    'nav.profile': 'Profile',
    'nav.settings': 'Settings',
    'nav.admin': 'Admin',
    'nav.logout': 'Logout',
    'nav.login': 'Login',

    // Home
    'home.title': 'GameStats',
    'home.subtitle': 'Search real-time player counts for Steam and Itch.io games,\nand share game recommendations with the community',
    'home.searchGames': 'Search Games',
    'home.viewPosts': 'View Posts',
    'home.features.title': 'Key Features',
    'home.features.stats': 'Real-time Statistics',
    'home.features.statsDesc': 'Check real-time concurrent player counts for Steam and Itch.io games. Discover trending games early.',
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

    // Post
    'post.players': 'Players',
    'post.peak': 'Peak',
    'post.likes': 'Likes',

    // Notifications
    'notifications.title': 'Notifications',
    'notifications.markAllRead': 'Mark all as read',
    'notifications.empty': 'No notifications',

    // Footer
    'footer.about': 'About',
    'footer.terms': 'Terms of Service',
    'footer.privacy': 'Privacy Policy',
    'footer.contact': 'Contact',
  },
  ko: {
    // Header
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
    'home.subtitle': 'Steam, Itch.io 게임의 실시간 동접자 수를 검색하고,\n커뮤니티와 게임 추천을 공유하세요',
    'home.searchGames': '게임 검색',
    'home.viewPosts': '게시물 보기',
    'home.features.title': '주요 기능',
    'home.features.stats': '실시간 통계',
    'home.features.statsDesc': 'Steam, Itch.io 게임의 실시간 동접자 수를 확인하세요. 트렌딩 게임을 빠르게 발견할 수 있습니다.',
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
    'home.subtitle': '实时搜索Steam和Itch.io游戏的在线人数，\n与社区分享游戏推荐',
    'home.searchGames': '搜索游戏',
    'home.viewPosts': '查看帖子',
    'home.features.title': '主要功能',
    'home.features.stats': '实时统计',
    'home.features.statsDesc': '查看Steam和Itch.io游戏的实时在线人数。快速发现热门游戏。',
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
