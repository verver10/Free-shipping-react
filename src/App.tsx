import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, ShoppingBag, Truck } from 'lucide-react';

type Judgment = '무료배송' | '추가 구매 안내' | '배송비 부과';

interface CalculationResult {
  originalPrice: number;
  discountAmount: number;
  threshold: number;
  paymentAmount: number;
  judgment: Judgment;
  shortageAmount: number;
}

type ResultState =
  | { status: 'idle' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: CalculationResult };

function normalizeNumber(value: number): number {
  return Number(value.toFixed(6));
}

function formatAmount(value: number): string {
  return value.toLocaleString('ko-KR');
}

export default function App() {
  const [originalPriceInput, setOriginalPriceInput] = useState<string>('');
  const [discountInput, setDiscountInput] = useState<string>('');
  const [thresholdInput, setThresholdInput] = useState<string>('');
  const [resultState, setResultState] = useState<ResultState>({ status: 'idle' });

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedPrice = originalPriceInput.trim();
    const trimmedDiscount = discountInput.trim();
    const trimmedThreshold = thresholdInput.trim();

    if (trimmedPrice === '' || trimmedDiscount === '' || trimmedThreshold === '') {
      setResultState({ status: 'error', message: '값을 확인해 주세요' });
      return;
    }

    const originalPrice = Number(trimmedPrice);
    const discountAmount = Number(trimmedDiscount);
    const threshold = Number(trimmedThreshold);

    if (
      !Number.isFinite(originalPrice) ||
      !Number.isFinite(discountAmount) ||
      !Number.isFinite(threshold) ||
      originalPrice < 0 ||
      discountAmount < 0 ||
      threshold < 0 ||
      discountAmount > originalPrice
    ) {
      setResultState({ status: 'error', message: '값을 확인해 주세요' });
      return;
    }

    const paymentAmount = normalizeNumber(originalPrice - discountAmount);

    let judgment: Judgment;
    let shortageAmount = 0;

    if (paymentAmount >= threshold) {
      judgment = '무료배송';
    } else if (paymentAmount >= threshold - 5000) {
      judgment = '추가 구매 안내';
      shortageAmount = normalizeNumber(threshold - paymentAmount);
    } else {
      judgment = '배송비 부과';
      shortageAmount = normalizeNumber(threshold - paymentAmount);
    }

    setResultState({
      status: 'success',
      data: {
        originalPrice,
        discountAmount,
        threshold,
        paymentAmount,
        judgment,
        shortageAmount,
      },
    });
  };

  const handleReset = () => {
    setOriginalPriceInput('');
    setDiscountInput('');
    setThresholdInput('');
    setResultState({ status: 'idle' });
  };

  const renderJudgmentIcon = (judgment: Judgment) => {
    if (judgment === '무료배송') {
      return <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />;
    }
    if (judgment === '추가 구매 안내') {
      return <ShoppingBag className="h-5 w-5 text-amber-600 shrink-0" aria-hidden="true" />;
    }
    return <Truck className="h-5 w-5 text-red-600 shrink-0" aria-hidden="true" />;
  };

  const getJudgmentTextColor = (judgment: Judgment) => {
    if (judgment === '무료배송') return 'text-emerald-700';
    if (judgment === '추가 구매 안내') return 'text-amber-700';
    return 'text-red-700';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            무료배송,결제 금액 계산기(B형)
          </h1>
          <span className="text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자:남기완
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <section
            aria-labelledby="input-section-heading"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div className="mb-6">
              <h2 id="input-section-heading" className="text-lg font-semibold text-slate-900">
                금액 입력
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                상품 정가, 할인금액, 무료배송 기준을 입력한 후 계산하기를 누르세요.
              </p>
            </div>

            <form noValidate onSubmit={handleCalculate} className="space-y-5">
              <div>
                <label
                  htmlFor="originalPrice"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  상품 정가
                </label>
                <div className="relative">
                  <input
                    id="originalPrice"
                    name="originalPrice"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 35000"
                    value={originalPriceInput}
                    onChange={(e) => setOriginalPriceInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 pr-12 text-base font-numeric text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="discountAmount"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  할인금액
                </label>
                <div className="relative">
                  <input
                    id="discountAmount"
                    name="discountAmount"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 5000"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 pr-12 text-base font-numeric text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="freeShippingThreshold"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  무료배송 기준
                </label>
                <div className="relative">
                  <input
                    id="freeShippingThreshold"
                    name="freeShippingThreshold"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 30000"
                    value={thresholdInput}
                    onChange={(e) => setThresholdInput(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 pr-12 text-base font-numeric text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15 transition-colors"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-medium text-slate-500">
                    원
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 min-h-[46px] rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  계산하기
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>
          </section>

          <section
            aria-labelledby="result-section-heading"
            aria-live="polite"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <div className="mb-6">
              <h2 id="result-section-heading" className="text-lg font-semibold text-slate-900">
                계산 결과 및 판정
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                최종 결제 금액과 무료배송 판정 결과를 확인합니다.
              </p>
            </div>

            {resultState.status === 'idle' && (
              <div className="py-6 border-t border-slate-100">
                <p className="text-sm text-slate-600">
                  왼쪽 입력칸에 금액을 입력하고 <span className="font-semibold text-slate-900">계산하기</span> 버튼을 눌러주세요.
                </p>
              </div>
            )}

            {resultState.status === 'error' && (
              <div
                role="alert"
                className="border-t border-slate-100 pt-6"
              >
                <div className="flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-4">
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-base font-semibold text-red-800">
                      {resultState.message}
                    </p>
                    <p className="mt-1 text-xs text-red-700 leading-relaxed">
                      빈칸이 있거나 음수가 입력된 경우, 또는 할인금액이 상품 정가보다 큰 경우 계산할 수 없습니다.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {resultState.status === 'success' && (
              <div className="border-t border-slate-100 pt-6 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-500 mb-1">
                      결제 금액
                    </span>
                    <p className="text-3xl sm:text-4xl font-bold font-numeric text-slate-900 tracking-tight">
                      {formatAmount(resultState.data.paymentAmount)}원
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="block text-xs font-medium text-slate-500 mb-1">
                      판정
                    </span>
                    <div className="inline-flex items-center gap-2">
                      {renderJudgmentIcon(resultState.data.judgment)}
                      <span
                        className={`text-xl font-bold whitespace-nowrap ${getJudgmentTextColor(resultState.data.judgment)}`}
                      >
                        {resultState.data.judgment}
                      </span>
                    </div>
                  </div>
                </div>

                {resultState.data.judgment !== '무료배송' && (
                  <div className="border-t border-slate-100 pt-4">
                    <p
                      className={`text-sm font-semibold font-numeric ${
                        resultState.data.judgment === '추가 구매 안내'
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }`}
                    >
                      {formatAmount(resultState.data.shortageAmount)}원 더 구매하면 무료배송
                    </p>
                  </div>
                )}

                <dl className="border-t border-slate-200 divide-y divide-slate-100 text-sm">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">상품 정가</dt>
                    <dd className="font-numeric font-medium text-slate-900">
                      {formatAmount(resultState.data.originalPrice)}원
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">할인금액</dt>
                    <dd className="font-numeric font-medium text-slate-900">
                      -{formatAmount(resultState.data.discountAmount)}원
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="font-semibold text-slate-900">결제 금액</dt>
                    <dd className="font-numeric font-bold text-slate-900">
                      {formatAmount(resultState.data.paymentAmount)}원
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-500">무료배송 기준</dt>
                    <dd className="font-numeric font-medium text-slate-900">
                      {formatAmount(resultState.data.threshold)}원
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="mt-8 border-t border-slate-200 pt-5">
              <h3 className="text-xs font-semibold text-slate-500 mb-3">
                판정 기준 안내
              </h3>
              <dl className="space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-emerald-700">무료배송</dt>
                  <dd className="text-right">결제 금액 ≥ 무료배송 기준</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-amber-700">추가 구매 안내</dt>
                  <dd className="text-right">기준 - 5,000원 ≤ 결제 금액 &lt; 기준</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-red-700">배송비 부과</dt>
                  <dd className="text-right">결제 금액 &lt; 기준 - 5,000원</dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
