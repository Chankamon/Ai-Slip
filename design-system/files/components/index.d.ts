export type Category = 'food' | 'travel' | 'goods' | 'bills' | 'health' | 'other';
export type Period = 'day' | 'week' | 'month';
export interface SpendTotalProps { label: string; amount: number; budget?: number; note?: string }
export interface BudgetMeterProps { spent: number; budget: number; label?: string }
export interface PeriodSwitchProps { value: Period; onChange?: (p: Period) => void; name?: string }
export interface SpendBarsProps { data: { label: string; full?: string; value: number | null; current?: boolean }[]; budget?: number; selected?: number; onSelect?: (index: number) => void }
export interface MonthCalendarProps { year: number; month: number; values: Record<number, number>; budget: number; today?: number; onSelect?: (day: number) => void }
export interface CategoryBreakdownProps { items: { category: Category; amount: number }[] }
export interface SlipDropzoneProps { onFiles?: (files: File[]) => void; status?: 'idle' | 'reading'; done?: number; total?: number; compact?: boolean; title?: string; dragging?: boolean }
export interface Slip { amount?: number; to?: string; date?: string; time?: string; category?: Category; ref?: string; image?: string; check?: Partial<Record<'amount' | 'to' | 'date' | 'time', string>> }
export interface SlipReviewProps { slip: Slip; onSave?: (expense: object) => void; onDiscard?: () => void; id?: string }
export interface CategoryPickerProps { value: Category; onChange?: (c: Category) => void; label?: string; name?: string }
export interface ExpenseRowProps { name: string; category: Category; amount: number; time?: string; source?: 'slip' | 'manual'; onClick?: () => void }
export interface DayGroupProps { date: string; total: number; children?: any }
export interface ButtonProps { variant?: 'primary' | 'secondary' | 'quiet' | 'danger'; icon?: string; busy?: boolean; block?: boolean; disabled?: boolean; onClick?: () => void; children?: any }
export interface TextFieldProps { id: string; label: string; value?: string; defaultValue?: string; onChange?: (e: any) => void; suffix?: string; hint?: string; error?: string; check?: string; big?: boolean }
export interface NoticeProps { tone?: 'info' | 'check' | 'over'; title: string; children?: any; action?: any }
export interface EmptyStateProps { title: string; icon?: string; children?: any; action?: any }
export interface TabBarProps { value: 'today' | 'summary' | 'budget'; onChange?: (tab: string) => void }
export interface IconProps { name: string; size?: number; label?: string }
