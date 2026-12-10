import { defineStore } from 'pinia'

const currency = new Intl.NumberFormat('en-KE', {
  style: 'currency',
  currency: 'KES',
  currencyDisplay: 'code',
})

export function formatWalletAmount(minorUnits) {
  return currency.format(minorUnits / 100)
}

export const useWalletStore = defineStore('wallet', {
  state: () => ({ activity: [] }),
  getters: {
    balance: ({ activity }) => activity.reduce((total, entry) => total + entry.amount, 0),
  },
  actions: {
    addDemoTopUp(amount) {
      this.activity.unshift({
        id: this.activity.length + 1,
        amount,
        date: new Date(),
      })
    },
  },
})
