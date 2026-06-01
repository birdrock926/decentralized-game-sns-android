import Card from '@/components/ui/Card';
import { FileText } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <FileText className="text-primary-500" size={32} />
          <h1 className="text-4xl font-bold">
            <span className="gradient-text">利用規約</span>
          </h1>
        </div>

        <Card className="p-8">
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-400 mb-6">最終更新日: 2026年1月17日</p>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第1条（適用）</h2>
              <p className="text-gray-300 mb-4">
                本利用規約（以下「本規約」といいます）は、GameStats（以下「当サービス」といいます）が提供するサービスの利用条件を定めるものです。
                登録ユーザーの皆さま（以下「ユーザー」といいます）には、本規約に従って、当サービスをご利用いただきます。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第2条（利用登録）</h2>
              <p className="text-gray-300 mb-4">
                登録希望者が当サービスの定める方法によって利用登録を申請し、当サービスがこれを承認することによって、利用登録が完了するものとします。
              </p>
              <p className="text-gray-300 mb-4">
                当サービスは、利用登録の申請者に以下の事由があると判断した場合、利用登録の申請を承認しないことがあり、その理由については一切の開示義務を負わないものとします。
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>利用登録の申請に際して虚偽の事項を届け出た場合</li>
                <li>本規約に違反したことがある者からの申請である場合</li>
                <li>その他、当サービスが利用登録を相当でないと判断した場合</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第3条（禁止事項）</h2>
              <p className="text-gray-300 mb-4">
                ユーザーは、当サービスの利用にあたり、以下の行為をしてはなりません。
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>法令または公序良俗に違反する行為</li>
                <li>犯罪行為に関連する行為</li>
                <li>当サービスの内容等、当サービスに含まれる著作権、商標権ほか知的財産権を侵害する行為</li>
                <li>当サービス、ほかのユーザー、またはその他第三者のサーバーまたはネットワークの機能を破壊したり、妨害したりする行為</li>
                <li>当サービスによって得られた情報を商業的に利用する行為</li>
                <li>当サービスのサービスの運営を妨害するおそれのある行為</li>
                <li>不正アクセスをし、またはこれを試みる行為</li>
                <li>他のユーザーに関する個人情報等を収集または蓄積する行為</li>
                <li>不正な目的を持って当サービスを利用する行為</li>
                <li>当サービスの他のユーザーまたはその他の第三者に不利益、損害、不快感を与える行為</li>
                <li>他のユーザーに成りすます行為</li>
                <li>当サービスが許諾しない当サービス上での宣伝、広告、勧誘、または営業行為</li>
                <li>面識のない異性との出会いを目的とした行為</li>
                <li>当サービスのサービスに関連して、反社会的勢力に対して直接または間接に利益を供与する行為</li>
                <li>その他、当サービスが不適切と判断する行為</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第4条（本サービスの提供の停止等）</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、以下のいずれかの事由があると判断した場合、ユーザーに事前に通知することなく本サービスの全部または一部の提供を停止または中断することができるものとします。
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>本サービスにかかるコンピュータシステムの保守点検または更新を行う場合</li>
                <li>地震、落雷、火災、停電または天災などの不可抗力により、本サービスの提供が困難となった場合</li>
                <li>コンピュータまたは通信回線等が事故により停止した場合</li>
                <li>その他、当サービスが本サービスの提供が困難と判断した場合</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第5条（利用制限および登録抹消）</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、ユーザーが以下のいずれかに該当する場合には、事前の通知なく、ユーザーに対して、本サービスの全部もしくは一部の利用を制限し、またはユーザーとしての登録を抹消することができるものとします。
              </p>
              <ul className="list-disc pl-6 text-gray-300 mb-4">
                <li>本規約のいずれかの条項に違反した場合</li>
                <li>登録事項に虚偽の事実があることが判明した場合</li>
                <li>その他、当サービスが本サービスの利用を適当でないと判断した場合</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第6条（免責事項）</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、本サービスに関して、ユーザーと他のユーザーまたは第三者との間において生じた取引、連絡または紛争等について一切責任を負いません。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第7条（サービス内容の変更等）</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、ユーザーに通知することなく、本サービスの内容を変更しまたは本サービスの提供を中止することができるものとし、これによってユーザーに生じた損害について一切の責任を負いません。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第8条（利用規約の変更）</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、必要と判断した場合には、ユーザーに通知することなくいつでも本規約を変更することができるものとします。
                なお、本規約の変更後、本サービスの利用を開始した場合には、当該ユーザーは変更後の規約に同意したものとみなします。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第9条（個人情報の取扱い）</h2>
              <p className="text-gray-300 mb-4">
                当サービスは、本サービスの利用によって取得する個人情報については、当サービス「プライバシーポリシー」に従い適切に取り扱うものとします。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第10条（準拠法・裁判管轄）</h2>
              <p className="text-gray-300 mb-4">
                本規約の解釈にあたっては、日本法を準拠法とします。
              </p>
              <p className="text-gray-300">
                本サービスに関して紛争が生じた場合には、当サービスの本店所在地を管轄する裁判所を専属的合意管轄とします。
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold mb-4">第11条（商標について）</h2>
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
