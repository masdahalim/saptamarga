import { Briefcase, Car, Home } from 'lucide-react';
import { formatIdr } from '../game/engine';
import { ASSET_CATALOG } from '../game/selection';
import type { CharacterState } from '../game/types';

interface AssetsPanelProps {
  character: CharacterState;
  onBuyAsset: (catalogId: string) => void;
  onSellAsset: (assetId: string) => void;
}

export function AssetsPanel({
  character,
  onBuyAsset,
  onSellAsset,
}: AssetsPanelProps) {
  const assetsValue = character.assets.reduce((acc, a) => acc + a.valueIdr, 0);
  const netWorth = character.cashIdr + character.investmentsIdr + assetsValue;
  const annualNetPassive = character.assets.reduce(
    (acc, a) => acc + (a.annualIncomeIdr - a.annualCostIdr),
    0
  );

  const getIcon = (category: 'kendaraan' | 'properti' | 'usaha') => {
    if (category === 'kendaraan') return <Car className="h-4 w-4 text-[#C99A2E]" />;
    if (category === 'properti') return <Home className="h-4 w-4 text-[#C99A2E]" />;
    return <Briefcase className="h-4 w-4 text-[#C99A2E]" />;
  };

  return (
    <div className="space-y-5">
      {/* Net Worth Summary */}
      <div className="rounded-lg border border-[#343E35] bg-[#161B17] p-4">
        <h2 className="font-display text-xl font-bold tracking-wide text-[#F3F1EB]">
          MANAJEMEN ASET &amp; KEKAYAAN KELUARGA
        </h2>
        <p className="mt-1 text-xs text-[#B2BBB0]">
          Bangun portofolio kendaraan, properti, dan usaha produktif. Aset diwariskan sebagai bagian harta dinasti lintas generasi.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded border border-[#283129] bg-[#111512] p-3">
            <div className="text-[11px] text-[#9CA69B]">Total Kekayaan Bersih</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#EAB308]">
              {formatIdr(netWorth)}
            </div>
          </div>
          <div className="rounded border border-[#283129] bg-[#111512] p-3">
            <div className="text-[11px] text-[#9CA69B]">Total Nilai Aset ({character.assets.length})</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#F3F1EB]">
              {formatIdr(assetsValue)}
            </div>
          </div>
          <div className="rounded border border-[#283129] bg-[#111512] p-3">
            <div className="text-[11px] text-[#9CA69B]">Arus Kas Aset / Thn</div>
            <div
              className={`mt-0.5 font-mono text-base font-bold tabular-nums ${
                annualNetPassive >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'
              }`}
            >
              {annualNetPassive >= 0 ? `+${formatIdr(annualNetPassive)}` : formatIdr(annualNetPassive)}
            </div>
          </div>
        </div>
      </div>

      {/* Owned Assets */}
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
          ASET YANG DIMILIKI ({character.assets.length})
        </h3>
        {character.assets.length === 0 ? (
          <p className="mt-2 text-xs text-[#9CA69B]">
            Belum ada aset pribadi terdaftar. Mulai beli kendaraan atau lahan produktif di bawah mulai usia 18 tahun.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {character.assets.map((asset) => {
              const net = asset.annualIncomeIdr - asset.annualCostIdr;
              return (
                <div
                  key={asset.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#2C352D] bg-[#111512] p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5">{getIcon(asset.category)}</div>
                    <div>
                      <div className="text-xs font-bold text-[#F3F1EB]">{asset.name}</div>
                      <div className="mt-0.5 font-mono text-[11px] tabular-nums text-[#9CA69B]">
                        Nilai Pasar: {formatIdr(asset.valueIdr)} · Arus Kas:{' '}
                        <span className={net >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'}>
                          {net >= 0 ? `+${formatIdr(net)}/thn` : `${formatIdr(net)}/thn`}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSellAsset(asset.id)}
                    className="rounded border border-[#49574A] bg-[#1D241E] px-3 py-1.5 text-xs font-semibold text-[#F3F1EB] hover:bg-[#29332A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Jual ({formatIdr(asset.valueIdr)})
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Asset Marketplace */}
      <div className="rounded-lg border border-[#2C352D] bg-[#161B17] p-4">
        <h3 className="font-display text-sm font-semibold tracking-wide text-[#E5E3DC]">
          PASAR PROPERTI, KENDARAAN &amp; USAHA
        </h3>
        <div className="mt-3 space-y-2.5">
          {ASSET_CATALOG.map((item) => {
            const canBuy = character.age >= 18 && character.cashIdr >= item.priceIdr;
            const net = item.annualIncomeIdr - item.annualCostIdr;
            return (
              <div
                key={item.catalogId}
                className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#283129] bg-[#111512] p-3.5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <div className="mt-0.5">{getIcon(item.category)}</div>
                  <div>
                    <div className="text-sm font-bold text-[#F3F1EB]">{item.name}</div>
                    <div className="text-xs text-[#B2BBB0]">{item.desc}</div>
                    <div className="mt-1 font-mono text-[11px] tabular-nums text-[#C99A2E]">
                      Harga {formatIdr(item.priceIdr)} · Arus Kas Bersih:{' '}
                      <span className={net >= 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'}>
                        {net >= 0 ? `+${formatIdr(net)}/thn` : `${formatIdr(net)}/thn`}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onBuyAsset(item.catalogId)}
                  className="rounded-md bg-[#C99A2E] px-4 py-2 text-xs font-bold text-[#111512] hover:bg-[#DFB244] disabled:cursor-not-allowed disabled:bg-[#273028] disabled:text-[#7D887C] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {character.age < 18 ? 'Min. Usia 18' : 'Beli Aset'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
