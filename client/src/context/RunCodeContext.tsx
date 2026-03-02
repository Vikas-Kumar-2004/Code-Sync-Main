import axiosInstance from "@/api/pistonApi"
import { Language, RunContext as RunContextType } from "@/types/run"
import {
    ReactNode,
    createContext,
    useContext,
    useState,
    useEffect,
} from "react"
import toast from "react-hot-toast"
import { useFileSystem } from "./FileContext"

// Judge0 language ID map
const languageMap: Record<string, number> = {
    javascript: 63,
    typescript: 74,
    python: 71,
    java: 62,
    c: 50,
    cpp: 54,
    csharp: 51,
    php: 68,
    ruby: 72,
    go: 60,
    rust: 73,
    swift: 83,
    kotlin: 78,
    r: 80,
    sql: 82,
    bash: 46,
}

// Extension to language name map
const extensionToLanguage: Record<string, string> = {
    js: "javascript",
    ts: "typescript",
    py: "python",
    java: "java",
    c: "c",
    cpp: "cpp",
    cs: "csharp",
    php: "php",
    rb: "ruby",
    go: "go",
    rs: "rust",
    swift: "swift",
    kt: "kotlin",
    r: "r",
    sql: "sql",
    sh: "bash",
}

const RunCodeContext = createContext<RunContextType | null>(null)

export const useRunCode = () => {
    const context = useContext(RunCodeContext)
    if (context === null) {
        throw new Error(
            "useRunCode must be used within a RunCodeContextProvider",
        )
    }
    return context
}

const RunCodeContextProvider = ({ children }: { children: ReactNode }) => {
    const { activeFile } = useFileSystem()
    const [input, setInput] = useState<string>("")
    const [output, setOutput] = useState<string>("")
    const [isRunning, setIsRunning] = useState<boolean>(false)
    const [supportedLanguages, setSupportedLanguages] = useState<Language[]>([])
    const [selectedLanguage, setSelectedLanguage] = useState<Language>({
        language: "",
        version: "",
        aliases: [],
    })

    // Build supported languages from our map
    useEffect(() => {
        const languages: Language[] = Object.keys(languageMap).map((lang) => ({
            language: lang,
            version: "latest",
            aliases: [lang],
        }))
        setSupportedLanguages(languages)
    }, [])

    // Set selected language based on file extension
    useEffect(() => {
        if (!activeFile?.name) return

        const extension = activeFile.name.split(".").pop()
        if (extension && extensionToLanguage[extension]) {
            const langName = extensionToLanguage[extension]
            setSelectedLanguage({
                language: langName,
                version: "latest",
                aliases: [langName],
            })
        } else {
            setSelectedLanguage({ language: "", version: "", aliases: [] })
        }
    }, [activeFile?.name])

    const runCode = async () => {
        try {
            if (!selectedLanguage?.language) {
                return toast.error("Please select a language to run the code")
            } else if (!activeFile) {
                return toast.error("Please open a file to run the code")
            } else {
                toast.loading("Running code...")
            }

            setIsRunning(true)

            const languageId = languageMap[selectedLanguage.language]
            if (!languageId) {
                toast.dismiss()
                toast.error("Language not supported")
                setIsRunning(false)
                return
            }
            console.log("SENDING TO JUDGE0:", {
                language_id: languageId,
                source_code: activeFile.content,
                stdin: input,
            })

            // Submit code to Judge0
            const submitResponse = await axiosInstance.post("/submissions?base64_encoded=true&wait=true", {
                language_id: languageId,
                source_code: btoa(unescape(encodeURIComponent(activeFile.content || ""))),
                stdin: btoa(input),
            })

            const result = submitResponse.data

            const stdout = result.stdout ? decodeURIComponent(escape(atob(result.stdout))) : ""
            const stderr = result.stderr ? decodeURIComponent(escape(atob(result.stderr))) : ""
            const compileOutput = result.compile_output ? decodeURIComponent(escape(atob(result.compile_output))) : ""

            if (stderr) {
                setOutput(stderr)
            } else if (compileOutput) {
                setOutput(compileOutput)
            } else {
                setOutput(stdout || "No output")
            }
            setIsRunning(false)
            toast.dismiss()
        } catch (error: any) {
            console.error(error)
            setIsRunning(false)
            toast.dismiss()
            toast.error("Failed to run the code")
        }
    }

    return (
        <RunCodeContext.Provider
            value={{
                setInput,
                output,
                isRunning,
                supportedLanguages,
                selectedLanguage,
                setSelectedLanguage,
                runCode,
            }}
        >
            {children}
        </RunCodeContext.Provider>
    )
}

export { RunCodeContextProvider }
export default RunCodeContext