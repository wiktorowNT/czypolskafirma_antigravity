"use client"

import { useState, useMemo, useEffect, type ReactNode } from "react"
import Link from "next/link"
import {
  ChevronRight,
  Search,
  X,
  Filter,
  Building2,
  BarChart3,
  TrendingUp,
  Calendar,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Scale,
  FolderOpen,
  MessageSquarePlus,
  Globe,
} from "lucide-react"
import { getCategoryIcon } from "@/components/category-icon"
import { CompanyLogo } from "@/components/company-logo"
import { CompanyGrid } from "@/components/CompanyGrid"
import { CategoryStats } from "@/components/CategoryStats"
import ComparisonPanel from "@/components/comparison-panel"
import { ReportDialog } from "@/components/report-dialog"
import ComparisonBar from "@/components/comparison-bar"
import { useComparison } from "@/hooks/use-comparison"
import companyDetailsData from "@/data/company-details.json"
import { countryNames } from "@/lib/countries"

interface CategoryItem {
  id: string
  brand: string
  company: string
  score: number
  badges: string[]
  logo?: string
  logoUrl?: string
  logoDarkUrl?: string
  brandColor?: string
  country_code?: string
  country_code_2?: string
  website_url?: string
}

interface Category {
  slug: string
  name: string
  short: string
  items: CategoryItem[]
}

export interface InnaKategoria {
  slug: string
  name: string
  icon?: string | null
}

interface CategoryPageViewProps {
  category: Category
  /** Pozostałe kategorie z serwera: linki są w wyjściowym HTML, bez zapytania z przeglądarki. */
  inneKategorie?: InnaKategoria[]
  /** Sekcje renderowane na serwerze pod listą firm (wpisy z bloga, inne kategorie). */
  ponizejListy?: ReactNode
}

type FilterState = "any" | "yes" | "no"

interface AdvancedFilters {
  headquarters: FilterState
  vatStatus: FilterState
  bankAccount: FilterState
  ageMin: number
  ageMax: number
}

const getPolishIndexComponents = (item: CategoryItem) => {
  const companyDetails = companyDetailsData[item.id as keyof typeof companyDetailsData]

  return {
    // 1. Siedziba/rejestr w Polsce (40%)
    headquarters: {
      weight: 40,
      value: item.badges.includes("HQ_PL") ? 100 : 0,
      status: item.badges.includes("HQ_PL") ? "✅" : "❌",
      label: "Siedziba w PL",
    },
    // 2. Status VAT "Czynny" (25%)
    vatStatus: {
      weight: 25,
      value: item.badges.includes("CIT_PL") ? 100 : 0,
      status: item.badges.includes("CIT_PL") ? "✅" : "❌",
      label: "VAT Czynny",
    },
    // 3. Polski rachunek bankowy (10%) - tylko jeśli VAT = "Czynny"
    bankAccount: {
      weight: 10,
      value: item.badges.includes("CIT_PL") && item.badges.includes("PL_CAPITAL_50") ? 100 : 0,
      status:
        item.badges.includes("CIT_PL") && item.badges.includes("PL_CAPITAL_50")
          ? "✅"
          : item.badges.includes("CIT_PL")
            ? "N/A"
            : "❌",
      label: "Rachunek w PL",
    },
    // 4. Wiek działalności (25%)
    businessAge: {
      weight: 25,
      value: companyDetails?.history
        ? Math.min(
          100,
          ((new Date().getFullYear() - Number.parseInt(companyDetails.history[0]?.date || "2000")) / 30) * 100,
        )
        : 50,
      status: companyDetails?.history
        ? `${new Date().getFullYear() - Number.parseInt(companyDetails.history[0]?.date || "2000")} lat`
        : "N/A",
      label: "Wiek działalności",
      years: companyDetails?.history
        ? new Date().getFullYear() - Number.parseInt(companyDetails.history[0]?.date || "2000")
        : null,
    },
  }
}



function getCountryFlag(countryCode?: string) {
  if (!countryCode) return "🏳️" // Fallback flag
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}

export default function CategoryPageView({ category, inneKategorie = [], ponizejListy }: CategoryPageViewProps) {
  // Filtry startują z wartości domyślnych, a parametry adresu (?q=, ?sort=, ...) czytamy po
  // zamontowaniu. `useSearchParams` wymusza przy prerenderze ISR granicę Suspense, poza którą
  // lista firm znika z HTML-a (render tylko w przeglądarce), a Google musi ją widzieć.
  const [parametryWczytane, setParametryWczytane] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [countryQuery, setCountryQuery] = useState("")
  const [sortBy, setSortBy] = useState("name-asc")
  const [capitalFilter, setCapitalFilter] = useState<{ polish: boolean; foreign: boolean }>({
    polish: false,
    foreign: false,
  })
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [showToast, setShowToast] = useState<{ message: string; type: "success" | "error" } | null>(null)
  const [expandedFilters, setExpandedFilters] = useState<string[]>(["advanced"])
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({})
  const [viewCountsLoading, setViewCountsLoading] = useState(false)

  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>({
    headquarters: "any",
    vatStatus: "any",
    bankAccount: "any",
    ageMin: 0,
    ageMax: 100,
  })

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search)
    const capital = searchParams.get("capital")
    if (searchParams.get("q")) setSearchTerm(searchParams.get("q") || "")
    if (searchParams.get("sort")) setSortBy(searchParams.get("sort") || "name-asc")
    if (capital) {
      setCapitalFilter({
        polish: capital === "polish" || capital === "all",
        foreign: capital === "foreign" || capital === "all",
      })
    }
    setAdvancedFilters({
      headquarters: (searchParams.get("hq") as FilterState) || "any",
      vatStatus: (searchParams.get("vat") as FilterState) || "any",
      bankAccount: (searchParams.get("bank") as FilterState) || "any",
      ageMin: Number.parseInt(searchParams.get("ageMin") || "0"),
      ageMax: Number.parseInt(searchParams.get("ageMax") || "100"),
    })
    setParametryWczytane(true)
  }, [])

  // Dawniej pobierane w przeglądarce z /api/categories, więc linków nie było w HTML-u.
  const sidebarCategories = inneKategorie

  // Fetch view counts for popularity sorting
  useEffect(() => {
    if (sortBy !== "popularity") return
    if (Object.keys(viewCounts).length > 0) return // already fetched

    async function fetchViewCounts() {
      setViewCountsLoading(true)
      try {
        const ids = category.items.map(item => item.id).join(",")
        const res = await fetch(`/api/companies/view-counts?ids=${ids}&days=30`)
        if (res.ok) {
          const data = await res.json()
          setViewCounts(data)
        }
      } catch (err) {
        console.error("Błąd pobierania popularności:", err)
      } finally {
        setViewCountsLoading(false)
      }
    }
    fetchViewCounts()
  }, [sortBy, category.items, viewCounts])

  const {
    comparedCompanies,
    showComparisonPanel,
    addToComparison,
    removeFromComparison,
    clearComparison,
    openComparisonPanel,
    closeComparisonPanel,
  } = useComparison()

  useEffect(() => {
    // Dopóki nie wczytaliśmy parametrów z adresu, nie nadpisujemy go wartościami domyślnymi.
    if (!parametryWczytane) return
    const params = new URLSearchParams()
    if (searchTerm) params.set("q", searchTerm)
    if (sortBy !== "name-asc") params.set("sort", sortBy)

    if (capitalFilter.polish && capitalFilter.foreign) params.set("capital", "all")
    else if (capitalFilter.polish) params.set("capital", "polish")
    else if (capitalFilter.foreign) params.set("capital", "foreign")

    if (advancedFilters.headquarters !== "any") params.set("hq", advancedFilters.headquarters)
    if (advancedFilters.vatStatus !== "any") params.set("vat", advancedFilters.vatStatus)
    if (advancedFilters.bankAccount !== "any") params.set("bank", advancedFilters.bankAccount)
    if (advancedFilters.ageMin > 0) params.set("ageMin", advancedFilters.ageMin.toString())
    if (advancedFilters.ageMax < 100) params.set("ageMax", advancedFilters.ageMax.toString())

    const newUrl = params.toString() ? `?${params.toString()}` : ""
    if (newUrl !== window.location.search) {
      // Sam adres, bez zapytania do serwera. `router.replace` przy każdym znaku w wyszukiwarce
      // pobierał z Vercela nowy ładunek RSC strony (przy trasie dynamicznej: pełny render).
      // Next synchronizuje swój router z history.replaceState, więc Wstecz działa jak dotąd.
      window.history.replaceState(null, "", `${window.location.pathname}${newUrl}`)
    }
  }, [parametryWczytane, searchTerm, sortBy, capitalFilter, advancedFilters])

  const showToastMessage = (message: string, type: "success" | "error" = "success") => {
    setShowToast({ message, type })
    setTimeout(() => setShowToast(null), 3000)
  }

  const toggleCompare = (companyId: string, brandName: string) => {
    if (comparedCompanies.includes(companyId)) {
      removeFromComparison(companyId)
      showToastMessage("Usunięto z porównania")
    } else {
      const success = addToComparison(companyId)
      if (success) {
        showToastMessage("Dodano do porównania")
      } else {
        showToastMessage("Maksymalnie 3 firmy można porównać", "error")
      }
    }
  }

  const filteredAndSortedItems = useMemo(() => {
    const filtered = category.items.filter((item) => {
      if (
        searchTerm &&
        !item.brand.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !item.company.toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return false
      }

      // Country filter
      if (countryQuery.trim()) {
        const query = countryQuery.toLowerCase().trim()
        const countryName = countryNames[item.country_code || ""]?.toLowerCase() || ""
        const countryCode = item.country_code?.toLowerCase() || ""
        if (!countryName.includes(query) && countryCode !== query) {
          return false
        }
      }

      const isPolish = item.country_code === "PL"
      if (capitalFilter.polish && !capitalFilter.foreign && !isPolish) return false
      if (!capitalFilter.polish && capitalFilter.foreign && isPolish) return false
      // - [ ] Polski -> Show polish
      // - [ ] Zagraniczny -> Show foreign
      // - [x] Polski, [ ] Zagraniczny -> Show Polish only
      // - [x] Polski, [x] Zagraniczny -> Show Both
      // - [ ] Polski, [ ] Zagraniczny -> Show All (default) OR Show None? 
      // Let's go with "Show All" if both unchecked for better UX, or treat them as toggles.
      // Logic above:
      // If polish=T, foreign=F -> Show Polish (hide foreign)
      // If polish=F, foreign=T -> Show Foreign (hide polish)
      // If polish=T, foreign=T -> Show All
      // If polish=F, foreign=F -> Show All

      // Wait, the logic: "if (capitalFilter.polish && !capitalFilter.foreign && !isPolish) return false" covers "Only Polish toggled".
      // "if (!capitalFilter.polish && capitalFilter.foreign && isPolish) return false" covers "Only Foreign toggled".
      // If both T: first line false (foreign is T), second line false (polish is T) -> Returns true (Show). Correct.
      // If both F: first line false (polish is F), second line false (foreign is F) -> Returns true (Show). Correct.

      const components = getPolishIndexComponents(item)

      // Headquarters filter
      if (advancedFilters.headquarters !== "any") {
        const hasHQ = item.badges.includes("HQ_PL")
        if (advancedFilters.headquarters === "yes" && !hasHQ) return false
        if (advancedFilters.headquarters === "no" && hasHQ) return false
      }

      // VAT Status filter
      if (advancedFilters.vatStatus !== "any") {
        const hasVAT = item.badges.includes("CIT_PL")
        if (advancedFilters.vatStatus === "yes" && !hasVAT) return false
        if (advancedFilters.vatStatus === "no" && hasVAT) return false
      }

      // Bank Account filter
      if (advancedFilters.bankAccount !== "any") {
        const hasBank = item.badges.includes("CIT_PL") && item.badges.includes("PL_CAPITAL_50")
        const isNA = !item.badges.includes("CIT_PL")
        if (advancedFilters.bankAccount === "yes" && !hasBank) return false
        if (advancedFilters.bankAccount === "no" && (hasBank || isNA)) return false
      }

      // Age filter
      if (components.businessAge.years !== null) {
        const age = components.businessAge.years
        if (age < advancedFilters.ageMin || age > advancedFilters.ageMax) return false
      }

      return true
    })

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name-asc":
          return a.brand.localeCompare(b.brand)
        case "name-desc":
          return b.brand.localeCompare(a.brand)
        case "age-asc": {
          const ageA = getPolishIndexComponents(a).businessAge.years || 0
          const ageB = getPolishIndexComponents(b).businessAge.years || 0
          return ageA - ageB
        }
        case "age-desc": {
          const ageA = getPolishIndexComponents(a).businessAge.years || 0
          const ageB = getPolishIndexComponents(b).businessAge.years || 0
          return ageB - ageA
        }
        case "popularity": {
          const viewsA = viewCounts[a.id] || 0
          const viewsB = viewCounts[b.id] || 0
          return viewsB - viewsA
        }
        default:
          return a.brand.localeCompare(b.brand)
      }
    })

    return filtered
  }, [category.items, searchTerm, sortBy, capitalFilter, advancedFilters, viewCounts, countryQuery])

  const metrics = useMemo(() => {
    // Polish threshold: country_code === 'PL'
    const polishCount = filteredAndSortedItems.filter(item => item.country_code === "PL").length
    const foreignCount = filteredAndSortedItems.length - polishCount

    // Get latest verification date
    const verificationDates = filteredAndSortedItems
      .map((item) => companyDetailsData[item.id as keyof typeof companyDetailsData]?.lastVerified)
      .filter(Boolean)
      .sort()
    const latestVerification = verificationDates.length > 0 ? verificationDates[verificationDates.length - 1] : null

    return {
      count: filteredAndSortedItems.length,
      polishCount,
      foreignCount,
      latestVerification,
    }
  }, [filteredAndSortedItems])

  const toggleFilterSection = (section: string) => {
    setExpandedFilters((prev) => (prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]))
  }

  const activeFilters = useMemo(() => {
    const filters = []
    if (capitalFilter.polish && !capitalFilter.foreign) filters.push({ key: "capital_pl", label: "Polska firma", value: "pl" })
    if (!capitalFilter.polish && capitalFilter.foreign) filters.push({ key: "capital_for", label: "Zagraniczna firma", value: "for" })

    if (advancedFilters.headquarters !== "any")
      filters.push({
        key: "hq",
        label: `Siedziba w PL: ${advancedFilters.headquarters === "yes" ? "Tak" : "Nie"}`,
        value: advancedFilters.headquarters,
      })
    if (advancedFilters.vatStatus !== "any")
      filters.push({
        key: "vat",
        label: `VAT czynny: ${advancedFilters.vatStatus === "yes" ? "Tak" : "Nie"}`,
        value: advancedFilters.vatStatus,
      })
    if (advancedFilters.bankAccount !== "any")
      filters.push({
        key: "bank",
        label: `Rachunek w PL: ${advancedFilters.bankAccount === "yes" ? "Tak" : "Nie"}`,
        value: advancedFilters.bankAccount,
      })
    if (advancedFilters.ageMin > 0 || advancedFilters.ageMax < 100)
      filters.push({
        key: "age",
        label: `Wiek: ${advancedFilters.ageMin}–${advancedFilters.ageMax} lat`,
        value: `${advancedFilters.ageMin}-${advancedFilters.ageMax}`,
      })
    return filters
  }, [capitalFilter, advancedFilters])

  const clearFilter = (key: string) => {
    switch (key) {
      case "capital_pl":
      case "capital_for":
        setCapitalFilter({ polish: false, foreign: false })
        break
      case "hq":
        setAdvancedFilters((prev) => ({ ...prev, headquarters: "any" }))
        break
      case "vat":
        setAdvancedFilters((prev) => ({ ...prev, vatStatus: "any" }))
        break
      case "bank":
        setAdvancedFilters((prev) => ({ ...prev, bankAccount: "any" }))
        break
      case "age":
        setAdvancedFilters((prev) => ({ ...prev, ageMin: 0, ageMax: 100 }))
        break
    }
  }

  const clearAllFilters = () => {
    setSearchTerm("")
    setCapitalFilter({ polish: false, foreign: false })
    setSortBy("name-asc")
    setAdvancedFilters({
      headquarters: "any",
      vatStatus: "any",
      bankAccount: "any",
      ageMin: 0,
      ageMax: 100,
    })
  }



  const FilterToggle = ({
    value,
    onChange,
    label,
  }: {
    value: FilterState
    onChange: (value: FilterState) => void
    label: string
  }) => (
    <div className="mb-4">
      <div className="text-sm font-medium text-ink-2 mb-2">{label}</div>
      <div className="flex bg-warm p-1 rounded-full">
        {(["any", "yes", "no"] as FilterState[]).map((option) => (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={`flex-1 px-3 py-1.5 text-xs font-bold rounded-full transition-all duration-200 ${value === option
              ? "bg-card text-ink"
              : "text-ink-3 hover:text-ink-2"
              }`}
          >
            {option === "any" ? "Dowolnie" : option === "yes" ? "Tak" : "Nie"}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      {showToast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-full text-sm font-bold animate-in slide-in-from-top-2 duration-200 ${showToast.type === "success" ? "bg-panel text-white" : "bg-brand text-white"
            }`}
        >
          {showToast.message}
        </div>
      )}

      <ComparisonPanel
        isOpen={showComparisonPanel}
        onClose={closeComparisonPanel}
        comparedCompanies={comparedCompanies}
        companies={category.items}
        onClear={clearComparison}
        categorySlug={category.slug}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-1.5 text-[13.5px] font-semibold text-ink-2">
            <li>
              <Link href="/" className="hover:text-ink transition-colors">
                Strona główna
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-ink-3" />
            </li>
            <li>
              <Link href="/kategorie" className="hover:text-ink transition-colors">
                Kategorie
              </Link>
            </li>
            <li>
              <ChevronRight className="w-3.5 h-3.5 text-ink-3" />
            </li>
            <li>
              <span className="text-ink">{category.name}</span>
            </li>
          </ol>
        </nav>

        {/* Hero Section */}
        <div className="mb-8">
          <h1 className="text-[32px] sm:text-[40px] font-extrabold tracking-tight leading-tight text-ink mb-1.5">
            {category.name}
          </h1>
          <p className="text-ink-2 text-[15px] font-medium">
            Znaleziono {metrics.count} firm w tej kategorii.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 space-y-6">


              {/* Capital Type Filter */}
              <div className="bg-card rounded-[20px] border-[1.5px] border-line p-5">
                <h3 className="text-[12.5px] font-extrabold uppercase tracking-[0.06em] text-ink-2 mb-3.5">Rodzaj kapitału</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded-md border-[1.5px] flex items-center justify-center transition-colors ${capitalFilter.polish ? "bg-panel border-panel" : "bg-card border-line group-hover:border-ink-3"
                      }`}>
                      {capitalFilter.polish && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={capitalFilter.polish}
                      onChange={(e) => setCapitalFilter(prev => ({ ...prev, polish: e.target.checked }))}
                    />
                    <span className="text-sm text-ink-2 group-hover:text-ink transition-colors">Polska firma</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded-md border-[1.5px] flex items-center justify-center transition-colors ${capitalFilter.foreign ? "bg-panel border-panel" : "bg-card border-line group-hover:border-ink-3"
                      }`}>
                      {capitalFilter.foreign && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={capitalFilter.foreign}
                      onChange={(e) => setCapitalFilter(prev => ({ ...prev, foreign: e.target.checked }))}
                    />
                    <span className="text-sm text-ink-2 group-hover:text-ink transition-colors">Zagraniczna firma</span>
                  </label>
                </div>
              </div>

              {/* Other Categories */}
              {sidebarCategories.length > 0 && (
                <div className="bg-card rounded-[20px] border-[1.5px] border-line p-5">
                  <h3 className="text-[12.5px] font-extrabold uppercase tracking-[0.06em] text-ink-2 mb-3.5">Inne kategorie</h3>
                  <div className="space-y-2">
                    {sidebarCategories.map((cat) => {
                      const Icon = cat.icon ? getCategoryIcon(cat.icon) : FolderOpen
                      return (
                        <Link
                          key={cat.slug}
                          href={`/kategoria/${cat.slug}`}
                          className="flex items-center gap-3 px-2 py-1.5 rounded-xl text-ink-2 hover:text-ink hover:bg-warm transition-colors group"
                        >
                          <div className="w-8 h-8 rounded-full bg-warm flex items-center justify-center text-ink-2 group-hover:bg-warm-2 transition-colors">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-[14.5px] font-semibold">{cat.name}</span>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Missing Company CTA */}
              <div className="bg-warm rounded-[20px] border-[1.5px] border-line p-5">
                <div className="flex items-center gap-3 mb-3">
                                    <h3 className="font-semibold text-ink text-sm">Nie widzisz firmy?</h3>
                </div>
                <p className="text-sm text-ink-2 mb-4 leading-relaxed">
                  Zgłoś brakującą markę: po weryfikacji trafi do bazy.
                </p>
                <ReportDialog>
                  <button
                    className="w-full flex items-center justify-center h-10 px-4 bg-card border-[1.5px] border-line text-ink text-sm font-bold rounded-full hover:border-ink transition-colors"
                  >
                    Zgłoś firmę
                  </button>
                </ReportDialog>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Search and Sort Header */}
            <div className="flex flex-col gap-4 mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-ink-3 w-5 h-5" />
                  <input
                    type="text"
                    placeholder={`Szukaj w kategorii ${category.name}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full h-[52px] pl-11 pr-4 bg-card border-[1.5px] border-ink rounded-full text-base font-medium outline-none focus:ring-4 focus:ring-brand/15 transition-all placeholder:text-ink-3"
                  />
                </div>

                <div className="flex items-center gap-3 self-end md:self-auto">
                  <div className="relative group flex-1 md:min-w-[200px]">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                      <Globe className="w-4 h-4 text-ink-3 group-focus-within:text-ink-2 transition-colors" />
                    </div>
                    <input
                      type="text"
                      placeholder="Kraj (np. Niemcy)..."
                      value={countryQuery}
                      onChange={(e) => setCountryQuery(e.target.value)}
                      className="w-full h-[52px] pl-10 pr-4 bg-card border-[1.5px] border-line rounded-full text-base font-medium outline-none focus:border-ink transition-all placeholder:text-ink-3"
                    />
                  </div>

                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="appearance-none h-[52px] pl-4 pr-10 bg-card border-[1.5px] border-line rounded-full text-[15px] font-bold text-ink focus:outline-none focus:border-ink cursor-pointer min-w-[180px]"
                    >
                      <option value="name-asc">Sortuj: Nazwa A-Z</option>
                      <option value="name-desc">Sortuj: Nazwa Z-A</option>
                      <option value="popularity">Najpopularniejsze</option>
                      <option value="age-desc">Najstarsze firmy</option>
                      <option value="age-asc">Najmłodsze firmy</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-ink-3 w-4 h-4 pointer-events-none" />
                  </div>

                  <button
                    onClick={() => setShowMobileFilters(true)}
                    className="lg:hidden w-[52px] h-[52px] grid place-items-center flex-shrink-0 bg-card border-[1.5px] border-line rounded-full text-ink hover:border-ink transition-colors"
                  >
                    <Filter className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="text-xs font-medium text-ink-3 self-center mr-1">Aktywne filtry:</span>
                {activeFilters.map((filter) => (
                  <div
                    key={filter.key}
                    className="flex items-center gap-1.5 h-8 px-3 bg-warm rounded-full text-[12.5px] font-bold text-ink"
                  >
                    <span>{filter.label}</span>
                    <button
                      onClick={() => clearFilter(filter.key)}
                      className="hover:text-brand transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-ink-3 hover:text-ink underline underline-offset-2 ml-2"
                >
                  Wyczyść
                </button>
              </div>
            )}

            {/* Company Grid */}
            <CompanyGrid
              companies={filteredAndSortedItems.map(item => ({
                ...item,
                website_url: item.website_url,
                headquartersInPL: item.badges.includes("HQ_PL"),
                vatActive: item.badges.includes("CIT_PL"),
              }))}
              categoryName={category.name}
              searchTerm={searchTerm}
              onClearFilters={clearAllFilters}
              showAds
            />

            {ponizejListy}
          </div>
        </div>

        <ComparisonBar
          comparedCompanies={comparedCompanies}
          companies={category.items}
          onRemove={removeFromComparison}
          onClear={clearComparison}
          onCompare={openComparisonPanel}
        />

        {showMobileFilters && (
          <div className="lg:hidden fixed inset-0 bg-black/50 z-50 backdrop-blur-sm">
            <div className="absolute right-0 top-0 h-full w-80 bg-card overflow-y-auto">
              <div className="p-5 border-b border-line flex items-center justify-between sticky top-0 bg-card z-10">
                <h2 className="text-lg font-bold text-ink">Filtry</h2>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-2 hover:bg-warm rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-ink-3" />
                </button>
              </div>
              <div className="p-5 space-y-8">
                {/* Mobile filters content - reusing the same logic as desktop sidebar */}
                <div>
                  <h3 className="text-[12.5px] font-extrabold uppercase tracking-[0.06em] text-ink-2 mb-3.5">Rodzaj kapitału</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded-md border-[1.5px] flex items-center justify-center transition-colors ${capitalFilter.polish ? "bg-panel border-panel" : "bg-card border-line"
                        }`}>
                        {capitalFilter.polish && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={capitalFilter.polish}
                        onChange={(e) => setCapitalFilter(prev => ({ ...prev, polish: e.target.checked }))}
                      />
                      <span className="text-sm text-ink-2">Polska firma</span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded-md border-[1.5px] flex items-center justify-center transition-colors ${capitalFilter.foreign ? "bg-panel border-panel" : "bg-card border-line"
                        }`}>
                        {capitalFilter.foreign && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={capitalFilter.foreign}
                        onChange={(e) => setCapitalFilter(prev => ({ ...prev, foreign: e.target.checked }))}
                      />
                      <span className="text-sm text-ink-2">Zagraniczna firma</span>
                    </label>
                  </div>
                </div>


                <div>
                  <h3 className="text-[12.5px] font-extrabold uppercase tracking-[0.06em] text-ink-2 mb-3.5">Szczegóły</h3>
                  <FilterToggle
                    value={advancedFilters.headquarters}
                    onChange={(value) => setAdvancedFilters((prev) => ({ ...prev, headquarters: value }))}
                    label="Siedziba w PL"
                  />
                  <FilterToggle
                    value={advancedFilters.vatStatus}
                    onChange={(value) => setAdvancedFilters((prev) => ({ ...prev, vatStatus: value }))}
                    label="VAT czynny"
                  />
                  <FilterToggle
                    value={advancedFilters.bankAccount}
                    onChange={(value) => setAdvancedFilters((prev) => ({ ...prev, bankAccount: value }))}
                    label="Rachunek w PL"
                  />
                </div>
              </div>
              <div className="p-5 border-t border-line sticky bottom-0 bg-card">
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="w-full h-12 bg-panel text-white rounded-full font-bold hover:bg-black transition-colors"
                >
                  Pokaż wyniki ({filteredAndSortedItems.length})
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
