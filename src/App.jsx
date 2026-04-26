// npm install lucide-react recharts firebase
import React, { useState, useEffect } from 'react';
import { Check, X, Home, ChevronRight, RotateCcw, AlertCircle, BookOpen, List, LogIn } from 'lucide-react';
import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// アプリ固有のID（他アプリとFirestoreで混ざらないようにするため）
const APP_ID = "QuizApp_CompanyLaw_001";

// --- 問題データ ---
const quizData = [
  {
    id: 1,
    title: "問題1 株式会社の概要: 社員と有限責任",
    question: "株式会社における社員と有限責任・無限責任に関する説明として、最も適切なものはどれか。",
    options: [
      "会社法において、株式会社の「社員」とは、従業員と出資者のことをいう。",
      "株式会社においては、有限責任の社員と無限責任の社員が存在する。",
      "株式会社の出資者責任はすべて間接有限責任である。",
      "無限責任社員は、その出資した会社が倒産した場合、債務の弁済などにおいて無限の責任を負うが、その範囲は個人的な財産にまで及ぶわけではない。"
    ],
    answerIndex: 2,
    explanation: `解答: ウ (3)\n\nここが重要：\n本問では株式会社における「社員」と有限責任・無限責任について問われています。\n株式会社において「社員」とは、会社に出資した株主のことをいい、従業員のことではありません。\n株式会社においてはすべての社員が「有限責任」社員となります。一方、個人事業主や合名会社の社員の場合は「無限責任」を負います。有限責任社員は、例えば会社が倒産した場合でも、出資した額までの責任しか負いません。\n法律用語は日常使う言葉と意味が異なることがありますが、試験において誤解することのないよう注意してください。\n\nア×: 会社法では、株式会社に出資した株主のことを「社員」と呼びます。ここでの「社員」は「出資者」のことをいい、出資をしていない「従業員」は当てはまりません。\nイ×: 株式会社には「有限責任社員」だけが存在します。有限責任社員と無限責任社員から成る組織は「合資会社」です。\nウ○: 間接責任とは直接債務者に負う責任ではなく、出資という形で間接的に負う責任のことです。株式会社の出資者責任はすべて間接有限責任です。よって、この記述は適切です。\nエ×: 無限責任では、事業に失敗して多額の債務を負って倒産した場合には、出資した額を超えて債務の弁済などの責任が生じます。よって、自己の全財産をもって弁済する事態もありえます。`
  },
  {
    id: 2,
    title: "問題2 株式会社の機関: 典型的な機関",
    question: "株式会社の各機関の説明として、最も適切なものはどれか。",
    options: [
      "代表取締役は、株主総会において取締役の中から選定され、会社を代表して業務の執行をする。",
      "取締役会は、株主総会で選任された取締役から構成され、業務運営の意思決定などを行う。",
      "会社法における株式会社の絶対的必要機関は、株主総会のみである。",
      "会社法における役員は、取締役と監査役のみである。"
    ],
    answerIndex: 1,
    explanation: `解答: イ (2)\n\nここが重要：\n本問では株式会社における代表的な機関について問われています。\n株式会社では、株主によって構成される「株主総会」が必ず置かれ、会社において最高の権限を持ちます。しかし、株主は経営のプロとは限らないため、プロの経営者に会社の運営を任せます。この際、適切な運営が行えるよう、運営や監視を行う「機関」を設置します。\n取締役は株主総会において選任されます。取締役会設置会社においては、「取締役会」が業務執行の意思決定を担います。取締役の中から選定する「代表取締役」は株式会社を代表して業務の執行を行います。\n会社経営が適切に行われているかどうかをチェックする機関としては「監査役」または「監査役会」があります。\nこれらは基礎的な事項ですので、漏れのないように押さえておきましょう。\n\nア×: 代表取締役は、株主総会ではなく取締役会において取締役の中から選定され、株式会社を代表して業務の執行を行います。よって、この説明は不適切です。\nイ○: 株主は必ずしも会社経営の専門家ということではないため、会社の運営をプロの経営者である取締役に任せます。取締役は株主総会で選任され、取締役会が設置されている会社ではその取締役会において業務運営の意思決定を行います。\nウ×: 会社法における絶対的必要機関は株主総会と取締役となっています。\nエ×: 会社法における役員は、取締役と監査役と会計参与のことです。`
  },
  {
    id: 3,
    title: "問題3 株主総会1:決議事項、定款",
    question: "株主総会とその決議事項及び定款に関する説明として、最も不適切なものはどれか。",
    options: [
      "株式会社において株主総会は必ず設置しなければならず、会社の最高意思決定機関として会社の基本的な意思決定を行う。",
      "取締役会を設置した会社の株主総会では、取締役や監査役の選任や解任、定款の変更、その他会社の合併や解散などの会社法で定める重要な事項に限り、決議を行うことができる。",
      "取締役会を設置しない会社の株主総会では、取締役や監査役の選任や解任、定款の変更、その他会社の合併や解散などの会社法で定める重要な事項の他、株式会社の組織管理やその他株式会社に関する一切の事項について決議できる。",
      "定款とは、会社の組織や運営などの根本的なルールを定めたものである。その重要性に鑑み、内容を変更するには、原則として株主総会の決議にかけることが必要である。"
    ],
    answerIndex: 1,
    explanation: `解答: イ (2)\n\nここが重要：\nこの問題では、株式会社には必ず置かねばならない「株主総会」と、その会社における憲法ともいえる「定款」について問われています。\n「株主総会」は会社の最高意思決定機関として必ず設置する必要があります。\n取締役会を設置しない会社と、設置した会社(取締役会設置会社)では、決定事項が変わります。取締役会設置会社では、通常の業務執行に関する意思決定を取締役会で行い、取締役の選任・解任など特に重要な意思決定のみ株主総会で行います。\nまた、「定款」というのは、会社の組織や運営などの根本的なルールを定めたものです。\n\nア○: 株主総会は、会社の最高意思決定機関として基本的な意思決定を行います。\nイ×: 取締役会を設置した会社では、会社法で定める重要な事項のほかに、定款で定めた事項についても決議をすることができます。「〜に限り」という部分が不適切です。\nウ○: 取締役会を設置しない会社では、株主総会で株式会社に関する一切の事項について決議できます。\nエ○: 定款は会社の根本原則を表すため、内容を変更するには原則として株主総会の決議が必要です。`,
    table: {
      headers: ["", "取締役会設置会社", "取締役会非設置会社"],
      rows: [
        ["業務執行の決定(原則)", "取締役会", "株主総会"],
        ["業務執行の決定(例外)", "取締役の選任・解任など会社法に定められた重要事項、定款に定められた事項は株主総会", "会社法に定められた重要事項、定款に定められた事項は取締役が決定可能"]
      ]
    }
  },
  {
    id: 4,
    title: "問題4 株主総会2:議事録、招集、決議、定足数",
    question: "株主総会の議事録、招集、決議及び定足数に関する説明として、最も適切なものはどれか。なお、定款に別段の定めはないものとする。",
    options: [
      "株主総会の議事録は、総会の日から5年間、本店に備え置かなければならない。",
      "株主総会の招集は、取締役会を設置した会社では、取締役会でしか行えない。",
      "普通決議での決議事項には、取締役や会計監査人の選任・解任や、監査役の選任、計算書類の承認などがあり、株主総会に出席した株主の議決権の過半数で決議できる。",
      "株主総会の定足数は議決権の3分の2以上である。"
    ],
    answerIndex: 2,
    explanation: `解答: ウ (3)\n\nここが重要：\n株主総会の議事録は、総会の日から10年間、本店に備え置かなければなりません。また議事録の写しを総会の日から5年間、支店に備え置きます。\n招集は、原則取締役会が決定し代表取締役が招集しますが、一定の場合、株主も招集できます。\n決議は、基本的には多数決です。普通決議は出席株主の過半数、特別決議は出席株主の3分の2以上の賛成が必要です。いずれも議決権を行使できる株主の過半数が出席する必要があります(定足数)。\n\nア×: 本店には5年ではなく10年間備え置きます。\nイ×: 例外的に一定の要件を満たした株主も招集を請求できます。\nウ○: 普通決議は過半数で決議でき、役員の選解任などがこれに該当します。この記述が適切です。\nエ×: 普通決議や特別決議を行う場合の定足数は原則として議決権の「過半数」です。`
  },
  {
    id: 5,
    title: "問題5 株主総会3: 決議の種類",
    question: "株主総会において、議決権を行使できる株主の議決権の過半数を有する株主が出席し、出席株主の議決権の過半数の賛成を要する決議事項として最も適切なものはどれか。なお、定款に別段の定めはないものとする。",
    options: [
      "定款の変更",
      "株式の併合",
      "監査役の解任",
      "取締役の解任"
    ],
    answerIndex: 3,
    explanation: `解答: エ (4)\n\nここが重要：\n本問では、株主総会の決議の種類（普通決議）について問われています。\n株主総会では、決議事項によって、普通決議、特別決議、特殊決議の3種類があります。\n普通決議（出席株主の過半数）：取締役や会計監査人の選任・解任、監査役の選任、計算書類の承認など。\n特別決議（出席株主の3分の2以上）：監査役の解任、定款の変更、事業の譲渡などの組織再編。\n\nア×: 定款の変更は根本を変更するため特別決議が必要です。\nイ×: 株式併合は株主に不利になるため、特別決議が必要です。\nウ×: 監査役は独立した立場から監視するため、簡単に解任されないよう特別決議が必要です。\nエ○: 取締役は株主から委任された者であり、解任は普通決議で行うことができます。`
  },
  {
    id: 6,
    title: "問題6 取締役",
    question: "取締役の義務と責任に関する説明として、最も不適切なものはどれか。",
    options: [
      "取締役には善良なる管理者として注意を払って業務を遂行するという「忠実義務」がある。",
      "取締役に課される「競業避止義務」とは、会社の事業と競業するような取引をしてはならないということである。",
      "取締役に課される「利益相反取引回避義務」とは会社と利益が対立するような取引をしてはならないということである。",
      "「任務懈怠責任」とは取締役が任務を怠って株式会社に損害を与えた場合、会社に対する損害賠償責任を負うことをいう。"
    ],
    answerIndex: 0,
    explanation: `解答: ア (1)\n\nここが重要：\n取締役には、善良なる管理者として注意を払って業務を遂行する「善管注意義務」と、会社に対して忠実に業務を遂行する「忠実義務」があります。\n忠実義務から導かれる具体的な義務として「競業避止義務」「利益相反取引回避義務」があります。これらを行う場合は株主総会などの承認が必要です。\n取締役が任務を怠って損害を与えた場合は「任務懈怠責任」を負います。\n\nア×: 「善良なる管理者として注意を払って業務を遂行する」のは「善管注意義務」です。「忠実義務」と混同させる不適切な説明です。\nイ○: 「競業避止義務」の説明として適切です。\nウ○: 「利益相反取引回避義務」の説明として適切です。\nエ○: 「任務懈怠責任」の説明として適切です。`
  },
  {
    id: 7,
    title: "問題7 取締役会と取締役",
    question: "取締役会・代表取締役・社外取締役の説明として、最も適切なものはどれか。なお、定款に別段の定めはないものとする。",
    options: [
      "取締役会の決議は、議決に加わることができる取締役の3分の2以上が出席し、その過半数で決議を行う。",
      "取締役会の設置は、株式譲渡制限会社ではない公開会社では必須となる。一方、株式譲渡制限会社の場合は、原則として取締役会の設置は任意となる。",
      "取締役会設置会社の場合でも、一定の要件を満たせば代表取締役を設置しないことができる(指名委員会等設置会社を除く)。",
      "社外取締役の要件の1つに、過去5年以内に当該株式会社やその子会社の業務を執行する取締役・執行役・支配人その他の使用人となったことがないことがある。"
    ],
    answerIndex: 1,
    explanation: `解答: イ (2)\n\nここが重要：\n「取締役会」が成立するためには、取締役の過半数が出席し、決議には出席した取締役の過半数の賛成が必要です。\n取締役会の設置は、公開会社では必須、株式譲渡制限会社では任意です。\n取締役会を設置した場合は「代表取締役」を選定する必要があります。\n「社外取締役」の要件には、過去10年以内にその会社等の業務執行取締役等となったことがないこと、などがあります。\n\nア×: 取締役会の決議は、取締役の過半数が出席し、その過半数の賛成が必要です(3分の2ではない)。\nイ○: 公開会社では必須、株式譲渡制限会社では任意。適切な記述です。\nウ×: 取締役会を設置した場合は、必ず代表取締役を選定する必要があります。\nエ×: 社外取締役の要件は、過去「5年以内」ではなく「10年以内」です。`
  },
  {
    id: 8,
    title: "問題8 監査役",
    question: "監査役の説明として、最も適切なものはどれか。",
    options: [
      "監査役は、取締役の業務執行について調査し監督する権限を持っているので、決算などの繁忙期を除いて事業の報告を求めることができる。",
      "株式譲渡制限会社では、定款で定めることにより監査役の監査の範囲を会計監査に限定することが認められている。",
      "監査役の選任には株主総会の特別決議が必要である。解任は普通決議で行われる。",
      "監査役の任期は原則3年である。"
    ],
    answerIndex: 1,
    explanation: `解答: イ (2)\n\nここが重要：\n監査役は、会社の業務と会計を監査する機関です。いつでも取締役や従業員に事業の報告を求めることができます。\n監査役の選任は株主総会の普通決議ですが、解任には「特別決議」が必要です。任期は原則4年です。\n\nア×: 監査役は「いつでも」事業の報告を求めることができます。時期の制限はありません。\nイ○: 株式譲渡制限会社では、定款で監査の範囲を会計監査に限定することが認められています。\nウ×: 選任が普通決議、解任が特別決議です(逆になっています)。\nエ×: 監査役の任期は原則4年です。`
  },
  {
    id: 9,
    title: "問題9 監査役会・社外監査役",
    question: "監査役会と社外監査役に関する説明として、最も適切なものはどれか。",
    options: [
      "監査役会の設置は原則任意だが、大会社または公開会社の場合は、監査役会の設置が義務付けられている。",
      "社外監査役は、過去20年以内に当該株式会社、またはその子会社の取締役・会計参与・執行役・支配人その他の使用人となったことがないものでなければならない。",
      "監査役会の決議において、定足数は過半数である。",
      "監査役会を設置するには、3人以上の監査役で、かつそのうち半数以上は社外監査役でなくてはならない。"
    ],
    answerIndex: 3,
    explanation: `解答: エ (4)\n\nここが重要：\n監査役会の設置は原則任意ですが、「大会社かつ公開会社」の場合は設置が義務付けられています。\n社外監査役の要件は過去10年以内です。\n監査役会の決議は過半数で行われますが、定足数という概念はありません(出席者数にかかわらず全監査役の過半数が必要)。\n監査役会は3人以上の監査役で、半数以上が社外監査役である必要があります。\n\nア×: 「大会社または公開会社」ではなく「大会社かつ公開会社」が正解です。\nイ×: 過去「20年以内」ではなく「10年以内」です。\nウ×: 監査役会には定足数という概念は存在せず、全監査役の過半数の賛成が必要です。\nエ○: 3人以上で半数以上が社外監査役である必要があります。適切な記述です。`
  },
  {
    id: 10,
    title: "問題10 会計監査人・会計参与",
    question: "会計監査人と会計参与に関する説明として、最も適切なものはどれか。",
    options: [
      "会計監査人の任期は1年で、この任期を変更することはできない。",
      "会計参与は、単独で、計算書類の作成を行う。",
      "会計監査人ならびに会計参与は、資格として公認会計士または監査法人であることが必要である。",
      "会計監査人同様、会計参与もその会社の役員ではない。"
    ],
    answerIndex: 0,
    explanation: `解答: ア (1)\n\nここが重要：\n・会計監査人：大会社で必須。財務諸表などの監査を行う。資格は公認会計士か監査法人。任期は1年(変更不可)。役員ではない。\n・会計参与：中小企業向け。取締役と「共同して」計算書類を作成。資格は公認会計士等のほか、税理士も可能。会社の役員という位置づけ。\n\nア○: 会計監査人の任期は1年で変更不可。適切な記述です。\nイ×: 会計参与は単独ではなく、取締役と共同して作成します。\nウ×: 会計参与は税理士や税理士法人も認められています。\nエ×: 会計参与は会社の「役員」です。`
  },
  {
    id: 11,
    title: "問題11 委員会(指名委員会等設置会社)",
    question: "指名委員会等設置会社に関する説明として、最も不適切なものはどれか。",
    options: [
      "指名委員会等設置会社では、監督機能を強化するための機関として、指名委員会、監査委員会、報酬委員会の3つの委員会を設置する必要がある。",
      "指名委員会等設置会社では、取締役会を必ず設置しなければならない。",
      "指名委員会等設置会社では、監査役を必ず設置しなければならない。",
      "指名委員会、監査委員会、報酬委員会はそれぞれ取締役3人以上から構成する必要がある。"
    ],
    answerIndex: 2,
    explanation: `解答: ウ (3)\n\nここが重要：\n会社法では、業務執行の監督機能を強化するための制度として「指名委員会等設置会社」が選択できます。指名、監査、報酬の3委員会を設置します。業務執行は執行役が行います。\n指名委員会等設置会社では「監査役を設置することができません」。監査委員会がその役割を担うためです。\n\nア○: 3つの委員会の設置が必要です。\nイ○: 取締役会は必ず設置しなければなりません。\nウ×: 監査役は設置できません(設置してはならない)。よってこの記述が不適切です。\nエ○: 3つの委員会はそれぞれ取締役3人以上から構成し、過半数を社外取締役にする必要があります。`
  },
  {
    id: 12,
    title: "問題12 委員会と執行役・執行役員",
    question: "執行役と代表執行役、執行役員制度に関する説明として、最も適切なものはどれか。",
    options: [
      "指名委員会等設置会社では、3人以上の執行役を選任する必要がある。",
      "指名委員会等設置会社においては、代表取締役は存在しない。",
      "指名委員会等設置会社における執行役の任期は2年であり、任期を延長することはできない。",
      "執行役員制度は、会社法に定められたもので、監督機能と業務執行権限を分離するために導入するものである。"
    ],
    answerIndex: 1,
    explanation: `解答: イ (2)\n\nここが重要：\n・執行役：指名委員会等設置会社で必須の機関(1人以上)。取締役会が選任・解任。代表執行役を選ぶため、代表取締役は存在しません。任期は原則1年。\n・執行役員：会社法で定められた制度ではなく、会社が任意で設置する「重要な使用人」です。\n\nア×: 執行役は「1人以上」選任する必要があります。\nイ○: 代表執行役が代表するため、代表取締役は存在しません。\nウ×: 執行役の任期は原則1年です。\nエ×: 執行役員制度は会社法で定められたものではありません。`
  },
  {
    id: 13,
    title: "問題13 委員会(監査等委員会設置会社)",
    question: "指名委員会等設置会社と監査等委員会設置会社に関する説明として、最も適切なものはどれか。",
    options: [
      "指名委員会等設置会社の取締役の任期は原則1年だが、監査等委員会設置会社の取締役の任期は原則2年である。",
      "指名委員会等設置会社、監査等委員会設置会社ともに、取締役は株主総会の普通決議で選任および解任することができる。",
      "指名委員会等設置会社、監査等委員会設置会社ともに、執行役が業務を執行し、代表執行役が会社を代表する。",
      "指名委員会等設置会社の各委員は取締役会で選定するが、監査等委員会設置会社の監査等委員は株主総会で選任する。"
    ],
    answerIndex: 3,
    explanation: `解答: エ (4)\n\nここが重要：\n平成27年から「監査等委員会設置会社」が採用できるようになりました。\n指名委員会等設置会社：取締役任期1年。各委員は取締役会で選定。業務執行は執行役。\n監査等委員会設置会社：監査等委員以外の取締役は任期1年、監査等委員の取締役は任期2年。監査等委員は株主総会で選任。業務執行は取締役。\n\nア×: 監査等委員会設置会社では、監査等委員でない取締役の任期は1年です。\nイ×: 監査等委員である取締役の解任は特別決議が必要です。\nウ×: 監査等委員会設置会社には執行役・代表執行役は存在せず、代表取締役が会社を代表します。\nエ○: 指名委員会等は取締役会で選定、監査等委員は株主総会で選任します。`
  },
  {
    id: 14,
    title: "問題14 株式譲渡制限による分類",
    question: "株式譲渡制限により分類された会社に関する説明として、最も不適切なものはどれか。",
    options: [
      "「公開会社」とは株主が所有する株式の全部または一部を自由に譲渡できるようになっている会社のことをいい、たとえ1株でも譲渡できれば公開会社である。",
      "定款により全ての株式に譲渡制限がかかった会社のことを「株式譲渡制限会社」という。",
      "譲渡制限株式を所有する株主が他の人に株式を売却する際には、会社の承認が必要になる。",
      "公開会社では、定款によって取締役を株主に限定することが可能である。"
    ],
    answerIndex: 3,
    explanation: `解答: エ (4)\n\nここが重要：\n・公開会社：全部または一部の株式を自由に譲渡できる会社(1株でも自由なら公開会社)。上場の有無は無関係。\n・株式譲渡制限会社(非公開会社)：全ての株式に譲渡制限がかかっている会社。\n\nア○: 1株でも自由に譲渡できれば公開会社です。\nイ○: 全ての株式に譲渡制限がかかった会社を株式譲渡制限会社といいます。\nウ○: 譲渡の際には会社の承認が必要です。\nエ×: 株式譲渡制限会社では取締役を株主に限定できますが、公開会社ではこの定めを置くことはできません。`
  },
  {
    id: 15,
    title: "問題15 大会社",
    question: "会社法における「大会社」と「大会社以外の会社」に関する説明として、最も適切なものはどれか。",
    options: [
      "会社法における大会社とは資本金が5億円以上かつ負債総額が200億円以上の株式会社のことをいう。",
      "大会社では会計監査人の設置が必須となる。",
      "大会社または公開会社の場合は、監査役会の設置が必須となる。",
      "大会社以外の会社では決算において損益計算書の公告が義務付けられているが、貸借対照表の公告は必須ではない。"
    ],
    answerIndex: 1,
    explanation: `解答: イ (2)\n\nここが重要：\n大会社は「資本金5億円以上」または「負債総額200億円以上」の会社です。\n大会社では「会計監査人」の設置が必須となります。また、大会社「かつ」公開会社の場合は、原則として監査役会の設置が必須です。\n決算公告において、大会社は貸借対照表と損益計算書、大会社以外は貸借対照表のみが必要です。\n\nア×: 「かつ」ではなく「または」です。\nイ○: 大会社では会計監査人の設置が必須です。\nウ×: 「大会社かつ公開会社」の場合に監査役会が必須です。\nエ×: 大会社以外は貸借対照表の公告が必須であり、損益計算書は必須ではありません。`
  },
  {
    id: 16,
    title: "問題16 機関設計の総合問題1",
    question: "株式会社の機関設計に関する次の文中の空欄A~Eに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n会社法は会社の機関の設置について、選択の自由を幅広く与えている。ただし、必ず設置しなければならない機関として、(A)と取締役がある。\n小規模な会社では、会社のチェック機関の設置は緩やかになる。会社法における大会社とは資本金5億円以上または負債の合計額が(B)億円以上の会社のことをいう。\n大会社以外の会社で株式譲渡制限会社では(C)の設置は原則任意だが、大会社以外の株式譲渡制限会社でも取締役会設置会社には(C)または(D)の設置が必須である。(D)は2006年の会社法改正により設けられた機関で、会社の役員で(E)。",
    options: [
      "A:株主総会 B:200 C:監査役 D:会計参与 E:ある",
      "A:取締役会 B:200 C:会計監査人 D:監査役 E:ない",
      "A:株主総会 B:300 C:監査役 D:会計監査人 E:ある",
      "A:取締役会 B:300 C:会計監査人 D:会計参与 E:ある",
      "A:株主総会 B:200 C:監査役 D:会計参与 E:ない"
    ],
    answerIndex: 0,
    explanation: `解答: ア (1)\n\nここが重要：\n必須の機関は(A: 株主総会)と取締役です。\n大会社は資本金5億円以上または負債総額(B: 200)億円以上の会社です。\n大会社以外の株式譲渡制限会社では(C: 監査役)の設置は任意ですが、取締役会設置会社の場合は(C: 監査役)または(D: 会計参与)の設置が必須となります。\n(D: 会計参与)は役員で(E: ある)機関です。`,
    table: {
      headers: ["機関", "株式譲渡制限会社(大会社以外)", "株式譲渡制限会社(大会社)", "公開会社(大会社以外)", "公開会社(大会社)"],
      rows: [
        ["株主総会", "必須", "必須", "必須", "必須"],
        ["取締役", "必須", "必須", "必須", "必須"],
        ["取締役会", "任意", "任意", "必須", "必須"],
        ["監査役", "任意(※1)", "必須", "必須", "必須"],
        ["会計監査人", "任意", "必須", "任意", "必須"],
        ["会計参与", "任意", "任意", "任意", "任意"]
      ]
    }
  },
  {
    id: 17,
    title: "問題17 機関設計の総合問題2",
    question: "会社法に定められた各機関の任期に関する次の文中の空欄A~Eに入る語句の組み合わせとして、最も適切なものを選べ。\n\n取締役の任期は原則(A)年であるが、株式譲渡制限会社においては定款に定めることにより(B)年まで延長することができる。ただし、指名委員会等設置会社においては(C)年となり、延長することはできない。\n監査役の任期は原則(D)年で短縮することはできない。\n会計参与の任期は取締役同様(A)年が原則である。\n会計監査人は(E)年が任期で延長できない。",
    options: [
      "A:2 B:5 C:3 D:2 E:2",
      "A:2 B:10 C:1 D:3 E:1",
      "A:2 B:10 C:1 D:4 E:1",
      "A:1 B:5 C:3 D:5 E:2"
    ],
    answerIndex: 2,
    explanation: `解答: ウ (3)\n\nここが重要：\n・取締役：原則(A: 2)年。株式譲渡制限会社では定款で(B: 10)年まで伸長可能。指名委員会等設置会社では(C: 1)年。\n・監査役：原則(D: 4)年。短縮不可(株式譲渡制限会社では10年まで伸長可能)。\n・会計参与：取締役同様、原則(A: 2)年。\n・会計監査人：任期は(E: 1)年で変更不可。`
  },
  {
    id: 18,
    title: "問題18 機関設計の総合問題3",
    question: "株式会社の機関設計についての説明として、最も不適切なものはどれか。",
    options: [
      "公開会社では、取締役会の設置が必須である。",
      "大会社では、会計監査人の設置が必須である。",
      "大会社以外の株式譲渡制限会社において、取締役会が設置された会社では、会計参与を設置すれば監査役は不要である。",
      "会計監査人設置会社では、監査役の設置は任意である。"
    ],
    answerIndex: 3,
    explanation: `解答: エ (4)\n\nここが重要：\n会計監査人を設置するには、原則は監査役を設置している必要があります。よって会計監査人と監査役はセットで設置されます。指名委員会等設置会社等では委員会の設置で代用されます。\n\nア○: 公開会社では取締役会の設置が必須です。\nイ○: 大会社では会計監査人の設置が必須です。\nウ○: 取締役会設置会社でも、会計参与を設置すれば監査役を置かなくてよい例外があります。\nエ×: 会計監査人を設置するには、原則「監査役」を設置する必要があります(任意ではない)。`
  }
];


// --- コンポーネント ---
export default function App() {
  const [view, setView] = useState("login"); // "login", "home", "quiz", "history"
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState({ history: {}, reviewList: {}, progressIndex: 0, progressMode: null });
  
  // Quiz State
  const [currentMode, setCurrentMode] = useState(null); // "all", "wrong", "review"
  const [quizList, setQuizList] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isResuming, setIsResuming] = useState(false);

  // --- Firebase操作系 ---
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!userId.trim()) return;

    try {
      setLoading(true);
      await signInAnonymously(auth);
      const docRef = doc(db, APP_ID, userId.trim());
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData({
          history: data.history || {},
          reviewList: data.reviewList || {},
          progressIndex: data.progressIndex || 0,
          progressMode: data.progressMode || null
        });
      } else {
        const newData = { history: {}, reviewList: {}, progressIndex: 0, progressMode: null };
        await setDoc(docRef, newData);
        setUserData(newData);
      }
      setView("home");
    } catch (error) {
      console.error("Login Error:", error);
      alert("ログインに失敗しました。");
    } finally {
      setLoading(false);
    }
  };

  const saveUserData = async (newData) => {
    try {
      const updatedData = { ...userData, ...newData };
      setUserData(updatedData);
      const docRef = doc(db, APP_ID, userId.trim());
      await updateDoc(docRef, newData);
    } catch (error) {
      console.error("Save Data Error:", error);
    }
  };

  // --- クイズ進行ロジック ---
  const startQuiz = (mode) => {
    let list = [];
    if (mode === "all") {
      list = quizData;
    } else if (mode === "wrong") {
      list = quizData.filter(q => userData.history[q.id] === "wrong");
    } else if (mode === "review") {
      list = quizData.filter(q => userData.reviewList[q.id] === true);
    }

    if (list.length === 0) {
      alert("該当する問題がありません。");
      return;
    }

    setQuizList(list);
    setCurrentMode(mode);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setIsResuming(false);
    
    saveUserData({ progressIndex: 0, progressMode: mode });
    setView("quiz");
  };

  const resumeQuiz = () => {
    if (!userData.progressMode) return;
    
    let list = [];
    if (userData.progressMode === "all") list = quizData;
    else if (userData.progressMode === "wrong") list = quizData.filter(q => userData.history[q.id] === "wrong");
    else if (userData.progressMode === "review") list = quizData.filter(q => userData.reviewList[q.id] === true);

    if (list.length === 0 || userData.progressIndex >= list.length) {
      clearProgress();
      return;
    }

    setQuizList(list);
    setCurrentMode(userData.progressMode);
    setCurrentQuestionIndex(userData.progressIndex);
    setSelectedOption(null);
    setShowExplanation(false);
    setIsResuming(true);
    setView("quiz");
  };

  const clearProgress = async () => {
    await saveUserData({ progressIndex: 0, progressMode: null });
  };

  const handleOptionSelect = async (idx) => {
    if (showExplanation) return;
    setSelectedOption(idx);
    setShowExplanation(true);

    const currentQuestion = quizList[currentQuestionIndex];
    const isCorrect = idx === currentQuestion.answerIndex;
    
    const newHistory = { ...userData.history, [currentQuestion.id]: isCorrect ? "correct" : "wrong" };
    const newProgressIndex = currentQuestionIndex + 1;

    console.log(`解答: ${isCorrect ? '正解' : '不正解'} - 保存中...`);
    await saveUserData({ history: newHistory, progressIndex: newProgressIndex });
  };

  const toggleReview = async (qId) => {
    const newReviewStatus = !userData.reviewList[qId];
    const newReviewList = { ...userData.reviewList, [qId]: newReviewStatus };
    await saveUserData({ reviewList: newReviewList });
  };

  const nextQuestion = async () => {
    if (currentQuestionIndex + 1 < quizList.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      // 完走した場合はプログレスをリセット
      alert("すべての問題を終了しました！");
      await clearProgress();
      setView("home");
    }
  };

  const goHome = async () => {
    // 途中で戻る場合は、解答済みなら次の問題へインデックスを進めて保存されているはず
    setView("home");
  };

  // --- UI レンダー ---
  if (view === "login") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white p-6 rounded-lg shadow-md w-full max-w-md text-center">
          <BookOpen className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-6">株式会社の機関設計<br/>スマート問題集</h1>
          <p className="text-sm text-gray-500 mb-4">合言葉を入力して学習データを同期します</p>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="合言葉を入力"
            className="w-full px-4 py-2 border rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            disabled={loading || !userId.trim()}
            className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center gap-2"
          >
            {loading ? "読み込み中..." : <><LogIn className="w-5 h-5" /> スタート</>}
          </button>
        </form>
      </div>
    );
  }

  if (view === "home") {
    const hasProgress = userData.progressMode && userData.progressIndex > 0;
    
    return (
      <div className="min-h-screen bg-gray-50 p-4 max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold text-gray-800">ホーム</h1>
          <span className="text-sm text-gray-500">ID: {userId}</span>
        </div>

        {hasProgress && (
          <div className="bg-orange-50 border border-orange-200 p-4 rounded-lg mb-6 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-orange-500 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-orange-800">学習の続きがあります</h3>
                <p className="text-sm text-orange-700 mt-1 mb-3">
                  モード: {userData.progressMode === 'all' ? 'すべての問題' : userData.progressMode === 'wrong' ? '前回不正解のみ' : '要復習のみ'}<br/>
                  進捗: {userData.progressIndex} 問目まで完了
                </p>
                <div className="flex gap-2">
                  <button onClick={resumeQuiz} className="bg-orange-500 text-white px-4 py-2 rounded-md text-sm font-bold hover:bg-orange-600 shadow-sm">
                    続きから再開する
                  </button>
                  <button onClick={clearProgress} className="bg-white text-orange-600 border border-orange-300 px-4 py-2 rounded-md text-sm font-bold hover:bg-orange-50 shadow-sm">
                    最初から
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-4">
          <button onClick={() => startQuiz("all")} className="bg-white p-4 rounded-lg shadow-sm border hover:border-blue-500 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-md"><BookOpen className="text-blue-600 w-6 h-6"/></div>
              <span className="font-bold text-gray-700 group-hover:text-blue-600">すべての問題 ({quizData.length}問)</span>
            </div>
            <ChevronRight className="text-gray-400 group-hover:text-blue-600" />
          </button>
          
          <button onClick={() => startQuiz("wrong")} className="bg-white p-4 rounded-lg shadow-sm border hover:border-red-500 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="bg-red-100 p-2 rounded-md"><X className="text-red-600 w-6 h-6"/></div>
              <span className="font-bold text-gray-700 group-hover:text-red-600">前回不正解の問題のみ</span>
            </div>
            <ChevronRight className="text-gray-400 group-hover:text-red-600" />
          </button>
          
          <button onClick={() => startQuiz("review")} className="bg-white p-4 rounded-lg shadow-sm border hover:border-yellow-500 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-100 p-2 rounded-md"><AlertCircle className="text-yellow-600 w-6 h-6"/></div>
              <span className="font-bold text-gray-700 group-hover:text-yellow-600">要復習の問題のみ</span>
            </div>
            <ChevronRight className="text-gray-400 group-hover:text-yellow-600" />
          </button>

          <button onClick={() => setView("history")} className="bg-white p-4 rounded-lg shadow-sm border hover:border-gray-500 flex items-center justify-between group mt-4">
            <div className="flex items-center gap-3">
              <div className="bg-gray-100 p-2 rounded-md"><List className="text-gray-600 w-6 h-6"/></div>
              <span className="font-bold text-gray-700">学習履歴一覧</span>
            </div>
            <ChevronRight className="text-gray-400" />
          </button>
        </div>
      </div>
    );
  }

  if (view === "history") {
    return (
      <div className="min-h-screen bg-gray-50 p-4 max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => setView("home")} className="text-blue-600 flex items-center gap-1 font-bold">
            <Home className="w-5 h-5"/> ホーム
          </button>
          <h1 className="text-xl font-bold text-gray-800">学習履歴</h1>
        </div>
        <div className="bg-white rounded-lg shadow-sm border divide-y">
          {quizData.map((q) => {
            const status = userData.history[q.id];
            const isReview = userData.reviewList[q.id];
            return (
              <div key={q.id} className="p-4 flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">{q.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {status === "correct" && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded flex items-center gap-1"><Check className="w-3 h-3"/>正解</span>}
                    {status === "wrong" && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded flex items-center gap-1"><X className="w-3 h-3"/>不正解</span>}
                    {!status && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">未解答</span>}
                  </div>
                </div>
                <button
                  onClick={() => toggleReview(q.id)}
                  className={`ml-4 p-2 rounded-md border ${isReview ? 'bg-yellow-100 border-yellow-300 text-yellow-700' : 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100'}`}
                  title="要復習チェック"
                >
                  <AlertCircle className="w-5 h-5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (view === "quiz") {
    const currentQuestion = quizList[currentQuestionIndex];
    if (!currentQuestion) return null;
    const isCorrectAnswer = selectedOption === currentQuestion.answerIndex;
    const isReview = userData.reviewList[currentQuestion.id];

    return (
      <div className="min-h-screen bg-gray-50 p-4 max-w-2xl mx-auto flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <button onClick={goHome} className="text-gray-500 flex items-center gap-1 hover:text-gray-700">
            <Home className="w-5 h-5"/> 中断
          </button>
          <span className="text-sm font-bold text-gray-500">
            {currentQuestionIndex + 1} / {quizList.length}問目
          </span>
        </div>

        <div className="bg-white p-5 rounded-lg shadow-sm border mb-4">
          <h2 className="text-lg font-bold text-gray-800 mb-2 border-b pb-2">{currentQuestion.title}</h2>
          <p className="text-gray-700 whitespace-pre-wrap">{currentQuestion.question}</p>
        </div>

        <div className="flex flex-col gap-3 flex-1">
          {currentQuestion.options.map((opt, idx) => {
            let btnClass = "text-left p-4 rounded-lg border shadow-sm transition-all ";
            if (!showExplanation) {
              btnClass += "bg-white hover:border-blue-500 hover:bg-blue-50";
            } else {
              if (idx === currentQuestion.answerIndex) {
                btnClass += "bg-green-100 border-green-500 font-bold";
              } else if (idx === selectedOption) {
                btnClass += "bg-red-100 border-red-500 opacity-70";
              } else {
                btnClass += "bg-gray-50 border-gray-200 opacity-50";
              }
            }

            return (
              <button
                key={idx}
                disabled={showExplanation}
                onClick={() => handleOptionSelect(idx)}
                className={btnClass}
              >
                <div className="flex gap-3">
                  <span className="font-bold text-gray-500 flex-shrink-0">{idx + 1}.</span>
                  <span className="text-gray-800">{opt}</span>
                </div>
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="mt-6 animate-fade-in pb-20">
            <div className={`p-4 rounded-t-lg font-bold flex items-center gap-2 text-white ${isCorrectAnswer ? 'bg-green-500' : 'bg-red-500'}`}>
              {isCorrectAnswer ? <><Check className="w-6 h-6"/> 正解！</> : <><X className="w-6 h-6"/> 不正解...</>}
            </div>
            
            <div className="bg-white border-x border-b border-gray-200 p-5 rounded-b-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800">解説</h3>
                <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-3 py-1.5 rounded border hover:bg-gray-100">
                  <input
                    type="checkbox"
                    checked={!!isReview}
                    onChange={() => toggleReview(currentQuestion.id)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-bold text-gray-700 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 text-yellow-600"/>要復習
                  </span>
                </label>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed mb-4">
                {currentQuestion.explanation}
              </p>
              
              {currentQuestion.table && (
                <div className="overflow-x-auto mt-4">
                  <table className="min-w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        {currentQuestion.table.headers.map((h, i) => (
                          <th key={i} className="border p-2 text-left font-bold text-gray-700">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {currentQuestion.table.rows.map((row, i) => (
                        <tr key={i}>
                          {row.map((cell, j) => (
                            <td key={j} className="border p-2 text-gray-600">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <button
              onClick={nextQuestion}
              className="mt-6 w-full bg-blue-600 text-white font-bold py-4 rounded-lg shadow-md hover:bg-blue-700 flex items-center justify-center gap-2 text-lg"
            >
              {currentQuestionIndex + 1 < quizList.length ? '次の問題へ' : '結果を見る'}
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
}