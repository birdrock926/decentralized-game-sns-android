import Card from '@/components/ui/Card';
import { Shield } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">プライバシーポリシー</span>
          </h1>
        </div>

        <Card className="p-8">
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-400 mb-6">最終更新日: 2026年1月17日</p>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">1. 個人情報の定義</h2>
              <p className="text-gray-300 mb-4">
                本プライバシーポリシーにおいて、個人情報とは、個人情報保護法第2条第1項により定義された個人情報、
                すなわち、生存する個人に関する情報であって、当該情報に含まれる氏名、生年月日その他の記述等により特定の個人を識別することができるもの（他の情報と容易に照合することができ、それにより特定の個人を識別することができることとなるものを含む）を指します。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">2. 個人情報の収集方法</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、ユーザーが利用登録をする際に、以下の個人情報を収集します：
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>氏名または表示名</li>
                <li>メールアドレス</li>
                <li>プロフィール画像</li>
                <li>ソーシャルメディアアカウント情報（Google、Twitter等）</li>
                <li>IPアドレス</li>
                <li>Cookie情報</li>
                <li>サービス利用履歴</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">3. 個人情報の利用目的</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、個人情報を以下の目的で利用します：
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>本サービスの提供・運営のため</li>
                <li>ユーザーからのお問い合わせに回答するため</li>
                <li>ユーザーが利用中のサービスの新機能、更新情報、キャンペーン等の案内をするため</li>
                <li>メンテナンス、重要なお知らせなど必要に応じたご連絡のため</li>
                <li>利用規約に違反したユーザーや、不正・不当な目的でサービスを利用しようとするユーザーの特定をし、ご利用をお断りするため</li>
                <li>ユーザーにご自身の登録情報の閲覧や変更、削除、ご利用状況の閲覧を行っていただくため</li>
                <li>サービス改善のための分析を行うため</li>
                <li>広告の配信・表示のため</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">4. 利用目的の変更</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、利用目的が変更前と関連性を有すると合理的に認められる場合に限り、個人情報の利用目的を変更するものとします。
                利用目的の変更を行った場合には、変更後の目的について、当サービス所定の方法により、ユーザーに通知し、または本ウェブサイト上に公表するものとします。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">5. 個人情報の第三者提供</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、次に掲げる場合を除いて、あらかじめユーザーの同意を得ることなく、第三者に個人情報を提供することはありません。
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>人の生命、身体または財産の保護のために必要がある場合であって、本人の同意を得ることが困難であるとき</li>
                <li>公衆衛生の向上または児童の健全な育成の推進のために特に必要がある場合であって、本人の同意を得ることが困難であるとき</li>
                <li>国の機関もしくは地方公共団体またはその委託を受けた者が法令の定める事務を遂行することに対して協力する必要がある場合であって、本人の同意を得ることにより当該事務の遂行に支障を及ぼすおそれがあるとき</li>
                <li>予め次の事項を告知あるいは公表し、かつ当サービスが個人情報保護委員会に届出をしたとき</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">6. 個人情報の開示</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、本人から個人情報の開示を求められたときは、本人に対し、遅滞なくこれを開示します。
                ただし、開示することにより次のいずれかに該当する場合は、その全部または一部を開示しないこともあり、開示しない決定をした場合には、その旨を遅滞なく通知します。
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>本人または第三者の生命、身体、財産その他の権利利益を害するおそれがある場合</li>
                <li>当サービスの業務の適正な実施に著しい支障を及ぼすおそれがある場合</li>
                <li>その他法令に違反することとなる場合</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">7. 個人情報の訂正および削除</h2>
              <p className="text-gray-300 mb-4">
                ユーザーは、当サービスの保有する自己の個人情報が誤った情報である場合には、当サービスが定める手続きにより、当サービスに対して個人情報の訂正、追加または削除（以下「訂正等」といいます）を請求することができます。
              </p>
              <p className="text-gray-300 mb-4">
                当サービスは、ユーザーから前項の請求を受けてその請求に応じる必要があると判断した場合には、遅滞なく、当該個人情報の訂正等を行うものとします。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">8. 個人情報の利用停止等</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、本人から、個人情報が、利用目的の範囲を超えて取り扱われているという理由、または不正の手段により取得されたものであるという理由により、
                その利用の停止または消去（以下「利用停止等」といいます）を求められた場合には、遅滞なく必要な調査を行います。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">9. Cookieおよびその他の技術の使用</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、Cookie及びこれに類する技術を使用することがあります。
                これらの技術は、当サービスによる本サービスの利用状況等の把握に役立ち、サービス向上に資するものです。
                Cookieを無効化されたいユーザーは、ウェブブラウザの設定を変更することによりCookieを無効化することができます。
                ただし、Cookieを無効化すると、本サービスの一部の機能をご利用いただけなくなる場合があります。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">10. 広告配信について</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、第三者配信の広告サービス（Google AdMob等）を利用しています。
                広告配信事業者は、ユーザーの興味に応じた広告を表示するためにCookieを使用することがあります。
              </p>
              <p className="text-gray-300 mb-4">
                Google AdMobに関する詳細情報やオプトアウトについては、
                <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-primary-400 hover:underline">
                  Googleのプライバシーポリシー
                </a>
                をご確認ください。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">11. アクセス解析ツール</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、サービスの利用状況を把握するために、Google Analytics等のアクセス解析ツールを使用しています。
                これらのツールは、トラフィックデータの収集のためにCookieを使用しています。
                このトラフィックデータは匿名で収集されており、個人を特定するものではありません。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">12. プライバシーポリシーの変更</h2>
              <p className="text-gray-300 mb-4">
                本ポリシーの内容は、法令その他本ポリシーに別段の定めのある事項を除いて、ユーザーに通知することなく、変更することができるものとします。
                当サービスが別途定める場合を除いて、変更後のプライバシーポリシーは、本ウェブサイトに掲載したときから効力を生じるものとします。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">13. お問い合わせ窓口</h2>
              <p className="text-gray-300 mb-4">
                本ポリシーに関するお問い合わせは、
                <a href="/contact" className="text-primary-400 hover:underline">お問い合わせページ</a>
                からご連絡ください。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">14. 商標について</h2>
              <p className="text-gray-300 mb-4">
                Steam及びSteamロゴは、米国およびその他の国におけるValve Corporationの商標または登録商標です。
              </p>
              <p className="text-gray-300 mb-4">
                Steam and the Steam logo are trademarks and/or registered trademarks of Valve Corporation in the U.S. and/or other countries.
              </p>
              <p className="text-gray-300">
                当サービスはValve Corporation及びSteamと提携・承認・スポンサーではありません。
              </p>
            </section>

            <div className="mt-12 pt-8 border-t border-dark-700">
              <p className="text-gray-400 text-center">以上</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
