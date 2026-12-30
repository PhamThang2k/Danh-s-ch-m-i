import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import { SpreadsheetMeta, extractSpreadsheetId } from '../lib/sheetsService';
import type { SharedGuestRsvp } from '../lib/firebaseConfigService';

interface SheetConfigDrawerProps {
  open: boolean;
  onClose: () => void;
  isAdminUnlocked: boolean;
  isCheckingAdminStatus: boolean;
  adminSetupRequired: boolean;
  isSubmittingAuth: boolean;
  adminAuthError: string | null;
  onAdminLogin: (password: string) => void;
  onAdminSetup: (password: string, confirmPassword: string) => void;
  onChangePassword: (newPassword: string, confirmPassword: string) => Promise<boolean>;
  isChangingPassword: boolean;
  onAdminLogout: () => void;
  isGoogleConnected: boolean;
  isLoggingInGoogle: boolean;
  googleEmail: string | null;
  onConnectGoogle: () => void;
  spreadsheetId: string;
  spreadsheetMeta: SpreadsheetMeta | null;
  activeSheetTitle: string;
  publicSheetError: string | null;
  isAutoSyncingSheet: boolean;
  recentRsvps: SharedGuestRsvp[];
  stats: {
    total: number;
    yes: number;
    no: number;
    late: number;
    pending: number;
  };
  isLoading: boolean;
  onConnectSpreadsheet: (spreadsheetId: string) => void;
  onSelectSheetTab: (sheetTitle: string) => void;
  onRefresh: () => void;
  onNotify: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function SheetConfigDrawer({
  open,
  onClose,
  isAdminUnlocked,
  isCheckingAdminStatus,
  adminSetupRequired,
  isSubmittingAuth,
  adminAuthError,
  onAdminLogin,
  onAdminSetup,
  onChangePassword,
  isChangingPassword,
  onAdminLogout,
  isGoogleConnected,
  isLoggingInGoogle,
  googleEmail,
  onConnectGoogle,
  spreadsheetId,
  spreadsheetMeta,
  activeSheetTitle,
  publicSheetError,
  isAutoSyncingSheet,
  recentRsvps,
  stats,
  isLoading,
  onConnectSpreadsheet,
  onSelectSheetTab,
  onRefresh,
  onNotify,
}: SheetConfigDrawerProps) {
  const [linkInput, setLinkInput] = useState(spreadsheetId);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [newPassInput, setNewPassInput] = useState('');
  const [confirmNewPassInput, setConfirmNewPassInput] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    setLinkInput(spreadsheetId);
  }, [spreadsheetId, open]);

  useEffect(() => {
    if (!open) {
      setPasswordInput('');
      setConfirmInput('');
      setShowPassword(false);
      setNewPassInput('');
      setConfirmNewPassInput('');
      setShowNewPassword(false);
    }
  }, [open, isAdminUnlocked]);

  if (!open) return null;

  const handleSubmitAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      onNotify('Vui lòng nhập mật khẩu quản lý.', 'error');
      return;
    }
    if (adminSetupRequired) {
      onAdminSetup(passwordInput, confirmInput);
    } else {
      onAdminLogin(passwordInput);
    }
  };

  const handleSubmitLink = (e: React.FormEvent) => {
    e.preventDefault();
    const extracted = extractSpreadsheetId(linkInput);
    if (!extracted) {
      onNotify('Vui lòng dán đường dẫn hoặc ID Google Sheet hợp lệ.', 'error');
      return;
    }
    onConnectSpreadsheet(extracted);
  };

  const handleSubmitChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassInput.length < 6) {
      onNotify('Mật khẩu mới phải có tối thiểu 6 ký tự.', 'error');
      return;
    }
    if (newPassInput !== confirmNewPassInput) {
      onNotify('Mật khẩu xác nhận không khớp.', 'error');
      return;
    }
    const ok = await onChangePassword(newPassInput, confirmNewPassInput);
    if (ok) {
      setNewPassInput('');
      setConfirmNewPassInput('');
      setShowNewPassword(false);
    }
  };

  const sheetUrl = spreadsheetId
    ? `https://docs.google.com/spreadsheets/d/${encodeURIComponent(spreadsheetId)}/edit`
    : '';

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-slate-950/60 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full sm:max-w-md md:max-w-lg h-[100dvh] shadow-2xl flex flex-col text-slate-900 overflow-hidden">
        {/* Header */}
        <div className="pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 sm:py-4 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              {isAdminUnlocked ? (
                <FileSpreadsheet className="w-5 h-5" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-black text-slate-900 truncate">
                {isAdminUnlocked ? 'Quản lý riêng — Google Sheets' : 'Đăng nhập quản lý'}
              </h2>
              <p className="text-[11px] font-medium text-slate-500 truncate">
                {isAdminUnlocked
                  ? googleEmail || 'Ban tổ chức Lữ đoàn 162'
                  : 'Khu vực dành riêng cho Ban tổ chức'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-200/70 transition-colors"
            aria-label="Đóng quản lý"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
          {!isAdminUnlocked ? (
            isCheckingAdminStatus ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
                <span className="text-xs font-semibold">Đang kiểm tra trạng thái quản lý...</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitAuth}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5"
              >
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto">
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-slate-900">
                    {adminSetupRequired
                      ? 'Thiết lập mật khẩu quản lý lần đầu'
                      : 'Nhập mật khẩu quản lý'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {adminSetupRequired
                      ? 'Tạo mật khẩu chung (tối thiểu 6 ký tự) dùng cho mọi thiết bị. Khi bấm lưu, hệ thống sẽ xác nhận quyền Ban tổ chức bằng Google 1 lần duy nhất.'
                      : 'Nhập mật khẩu Ban tổ chức để xem thống kê và mở bảng tính Google Sheets.'}
                  </p>
                </div>

                {adminAuthError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{adminAuthError}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password-input"
                      className="block text-[11px] font-bold text-slate-700"
                    >
                      {adminSetupRequired ? 'Mật khẩu mới' : 'Mật khẩu'}
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password-input"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={adminSetupRequired ? 'new-password' : 'current-password'}
                        autoFocus
                        placeholder={
                          adminSetupRequired ? 'Tối thiểu 6 ký tự...' : 'Nhập mật khẩu...'
                        }
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full bg-white border-2 border-slate-300 focus:border-blue-500 rounded-xl pl-3.5 pr-10 py-2.5 text-base sm:text-sm text-slate-900 font-medium focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {adminSetupRequired && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="admin-confirm-password-input"
                        className="block text-[11px] font-bold text-slate-700"
                      >
                        Xác nhận mật khẩu
                      </label>
                      <input
                        id="admin-confirm-password-input"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Nhập lại mật khẩu..."
                        value={confirmInput}
                        onChange={(e) => setConfirmInput(e.target.value)}
                        className="w-full bg-white border-2 border-slate-300 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-slate-900 font-medium focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-black text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-colors"
                >
                  {isSubmittingAuth ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xác thực...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>{adminSetupRequired ? 'Thiết lập & Đăng nhập' : 'Đăng nhập'}</span>
                    </>
                  )}
                </button>
              </form>
            )
          ) : (
            <>
              {/* Live Summary Stats (private to organizer) */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 text-center">
                <div className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-1">
                  <div className="text-sm font-black text-slate-900 tabular-nums">{stats.total}</div>
                  <div className="text-[9px] font-bold text-slate-500 uppercase">Tổng</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl py-2 px-1">
                  <div className="text-sm font-black text-emerald-700 tabular-nums">{stats.yes}</div>
                  <div className="text-[9px] font-bold text-emerald-700 uppercase">Tham gia</div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-xl py-2 px-1">
                  <div className="text-sm font-black text-red-700 tabular-nums">{stats.no}</div>
                  <div className="text-[9px] font-bold text-red-700 uppercase">Vắng</div>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl py-2 px-1">
                  <div className="text-sm font-black text-amber-700 tabular-nums">{stats.late}</div>
                  <div className="text-[9px] font-bold text-amber-700 uppercase">Muộn</div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl py-2 px-1">
                  <div className="text-sm font-black text-blue-700 tabular-nums">{stats.pending}</div>
                  <div className="text-[9px] font-bold text-blue-700 uppercase">Chưa XN</div>
                </div>
              </div>

              {/* Connect Existing Sheet */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  <Link2 className="w-4 h-4 text-blue-600" />
                  <span>Liên kết Google Sheet nạp trước</span>
                </div>
                <form onSubmit={handleSubmitLink} className="space-y-2.5">
                  <input
                    type="text"
                    placeholder="Dán URL hoặc ID Google Sheets..."
                    value={linkInput}
                    onChange={(e) => setLinkInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-base sm:text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={isLoading || isLoggingInGoogle}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      {isLoading || isLoggingInGoogle ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                      <span>
                        {isGoogleConnected ? 'Kết nối & tải danh sách' : 'Lưu mã bảng tính'}
                      </span>
                    </button>
                    {spreadsheetId && (
                      <button
                        type="button"
                        onClick={onRefresh}
                        disabled={isLoading || isLoggingInGoogle}
                        className="py-2.5 px-3.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5"
                        title="Tải lại dữ liệu từ Google Sheets"
                      >
                        <RefreshCw
                          className={`w-4 h-4 ${
                            isLoading || isLoggingInGoogle ? 'animate-spin' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </form>

                {publicSheetError && !isGoogleConnected && (
                  <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 space-y-2.5 text-xs text-amber-950">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-1 leading-relaxed">
                        <p className="font-bold">
                          Bảng tính này đang ở chế độ riêng tư nên chưa tự tải được.
                        </p>
                        <p className="text-[11px] text-amber-900">
                          Để mọi thiết bị tự động cập nhật: mở bảng tính → bấm{' '}
                          <strong>Chia sẻ</strong> → <strong>Quyền truy cập chung</strong> → chọn{' '}
                          <strong>Bất kỳ ai có đường liên kết</strong> (<strong>Người xem</strong>).
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onConnectGoogle}
                      disabled={isLoggingInGoogle || isLoading}
                      className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      {isLoggingInGoogle ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>Kết nối Google để tải ngay</span>
                    </button>
                  </div>
                )}

                {spreadsheetMeta && spreadsheetMeta.sheets.length > 1 && (
                  <div className="space-y-1 pt-1">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Trang tính (Tab)
                    </label>
                    <select
                      value={activeSheetTitle}
                      onChange={(e) => onSelectSheetTab(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-base sm:text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
                    >
                      {spreadsheetMeta.sheets.map((s) => (
                        <option key={s.sheetId} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {sheetUrl && (
                  <a
                    href={sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Mở trên Google Sheets</span>
                  </a>
                )}
                {isAutoSyncingSheet && (
                  <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang tự động đánh dấu tích về Google Sheets...</span>
                  </p>
                )}
              </section>

              {/* Real-time Confirmations Feed */}
              <section className="space-y-2.5 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span>Đã xác nhận trên hệ thống ({recentRsvps.length})</span>
                  </div>
                </div>
                {recentRsvps.length === 0 ? (
                  <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-center">
                    Chưa có đại biểu nào xác nhận trên hệ thống chung.
                  </p>
                ) : (
                  <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-2xl bg-white">
                    {recentRsvps.map((item) => (
                      <div key={item.rsvpId} className="px-3 py-2.5 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 leading-snug break-words">
                              {item.name}
                            </p>
                            {item.title && (
                              <p className="text-[11px] text-slate-500 leading-snug break-words">
                                {item.title}
                              </p>
                            )}
                          </div>
                          <span
                            className={`shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full ${
                              item.rsvp === 'yes'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {item.rsvp === 'yes'
                              ? item.lateMinutes > 0
                                ? `Muộn ${item.lateMinutes}p`
                                : 'Tham gia'
                              : 'Vắng'}
                          </span>
                        </div>
                        {item.note && (
                          <p className="text-[11px] text-slate-700 bg-slate-50 rounded-lg px-2 py-1 break-words">
                            {item.note}
                          </p>
                        )}
                        {item.displayUpdatedAt && (
                          <p className="text-[10px] text-slate-400">{item.displayUpdatedAt}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Change Shared Management Password */}
              <section className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  <span>Đổi mật khẩu quản lý</span>
                </div>
                <form
                  onSubmit={handleSubmitChangePassword}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
                >
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Mật khẩu mới (tối thiểu 6 ký tự)..."
                      value={newPassInput}
                      onChange={(e) => setNewPassInput(e.target.value)}
                      className="w-full bg-white border border-slate-300 focus:border-blue-500 rounded-xl pl-3.5 pr-10 py-2.5 text-base sm:text-xs text-slate-900 font-medium focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      aria-label={showNewPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu mới..."
                    value={confirmNewPassInput}
                    onChange={(e) => setConfirmNewPassInput(e.target.value)}
                    className="w-full bg-white border border-slate-300 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-base sm:text-xs text-slate-900 font-medium focus:outline-none"
                  />
                  {!isGoogleConnected && (
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Khi lưu mật khẩu mới, trình duyệt sẽ mở xác nhận Google Ban tổ chức để đồng bộ cho mọi thiết bị.
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isChangingPassword || isLoggingInGoogle}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    {isChangingPassword ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang lưu mật khẩu...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>Lưu mật khẩu mới</span>
                      </>
                    )}
                  </button>
                </form>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500">
            Mở nhanh bằng đường dẫn <span className="font-mono font-bold">?admin=1</span>
          </span>
          {isAdminUnlocked && (
            <button
              type="button"
              onClick={onAdminLogout}
              className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
