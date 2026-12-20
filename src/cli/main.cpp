#include "engine.hpp"

#include <charconv>
#include <chrono>
#include <filesystem>
#include <fstream>
#include <functional>
#include <iostream>
#include <iterator>
#include <random>
#include <stdexcept>
#include <utility>

namespace {
using namespace stacklab;
namespace fs = std::filesystem;
struct EndOfInput {};

std::string line(const char* prompt) {
    std::cout << prompt;
    std::string value;
    if (!std::getline(std::cin, value)) throw EndOfInput{};
    return value;
}

Id readId(const char* prompt) {
    const auto value = line(prompt);
    Id id{};
    auto end = value.data() + value.size();
    auto [ptr, error] = std::from_chars(value.data(), end, id);
    if (error != std::errc{} || ptr != end) throw std::invalid_argument("Introdu un număr valid.");
    return id;
}

Timestamp now() {
    using namespace std::chrono;
    return duration_cast<seconds>(system_clock::now().time_since_epoch()).count();
}

void save(const Engine& engine, const fs::path& path) {
    auto tmp = path;
    tmp += ".tmp";
    if (fs::exists(tmp)) throw std::runtime_error("Fișierul temporar există deja.");
    std::ofstream output(tmp, std::ios::binary);
    output << engine.exportJson() << '\n';
    output.close();
    if (!output) throw std::runtime_error("Scriere eșuată. Verifică fișierul temporar.");
    fs::rename(tmp, path);
}

void run(Engine& engine, const fs::path& file) {
    Id active = engine.decks().empty() ? engine.addDeck("General") : engine.decks().begin()->first;
    auto list = [&](const std::string& text) {
        const auto ids = engine.search(active, text);
        if (ids.empty()) std::cout << "Niciun card.\n";
        for (auto id : ids) {
            const auto& item = engine.card(id);
            std::cout << '#' << id << "  " << item.question << " → " << item.answer
                      << "  | repetări " << item.history.size() << '\n';
        }
    };
    auto chooseCard = [&] {
        list("");
        const auto id = readId("ID card: ");
        if (engine.card(id).deck != active) throw std::invalid_argument("Card din alt pachet.");
        return id;
    };
    auto study = [&](std::optional<Timestamp> due) {
        engine.start(active, std::random_device{}(), due);
        if (engine.session().done()) std::cout << "Niciun card de studiat.\n";
        while (!engine.session().done()) {
            std::cout << engine.card(engine.session().current()).question << '\n';
            if (line("Enter pentru răspuns, q pentru oprire: ") == "q") {
                engine.stop();
                return;
            }
            std::cout << engine.reveal() << '\n';
            const auto choice = readId("1 Din nou  2 Greu  3 Bine  4 Ușor: ");
            if (choice < 1 || choice > 4) throw std::invalid_argument("Evaluare invalidă.");
            const auto state = engine.rate(static_cast<Rating>(choice - 1), now());
            save(engine, file);
            if (state.days) std::cout << "Interval în zile: " << state.days << '\n';
            else std::cout << "Repetă peste 10 minute.\n";
        }
    };
    bool running = true;
    using Command = std::pair<std::string, std::function<void()>>;
    const std::map<Id, Command> menu{
        {1, {"Adaugă", [&] {
            auto question = line("Întrebare: ");
            auto answer = line("Răspuns: ");
            const auto id = engine.addCard(active, question, answer);
            save(engine, file);
            std::cout << "Card adăugat #" << id << '\n';
        }}},
        {2, {"Listează", [&] { list(""); }}},
        {3, {"Studiază toate", [&] { study({}); }}},
        {4, {"Șterge", [&] { engine.remove(chooseCard()); save(engine, file); }}},
        {5, {"Ieșire", [&] { running = false; }}},
        {6, {"Editează", [&] {
            const auto id = chooseCard();
            auto question = line("Întrebare nouă: ");
            engine.edit(id, question, line("Răspuns nou: "));
            save(engine, file);
        }}},
        {7, {"Caută", [&] { list(line("Text: ")); }}},
        {8, {"Pachet nou", [&] {
            active = engine.addDeck(line("Titlu: "));
            save(engine, file);
        }}},
        {9, {"Schimbă pachetul", [&] {
            for (const auto& [id, deck] : engine.decks())
                std::cout << '#' << id << "  " << deck.title << '\n';
            auto id = readId("ID pachet: ");
            if (!engine.decks().contains(id)) throw std::invalid_argument("Pachet inexistent.");
            active = id;
        }}},
        {10, {"Studiază scadentele", [&] { study(now()); }}}
    };
    while (running) {
        std::cout << "\nSTACKLAB · " << engine.decks().at(active).title << '\n';
        for (const auto& [key, command] : menu)
            std::cout << key << ". " << command.first << (key % 3 == 0 ? "\n" : "   ");
        try {
            auto it = menu.find(readId("\nAlege: "));
            if (it == menu.end()) throw std::invalid_argument("Opțiune invalidă.");
            it->second.second();
        } catch (const std::invalid_argument& error) {
            engine.stop();
            std::cout << error.what() << '\n';
        }
    }
}
} // namespace

int main(int argc, char** argv) {
    try {
        if (argc > 2) throw std::invalid_argument("Utilizare: flashcards [fișier.json]");
        const fs::path file = argc == 2 ? argv[1] : "stacklab.json";
        Engine engine;
        if (fs::exists(file)) {
            std::ifstream input(file, std::ios::binary);
            if (!input) throw std::runtime_error("Nu pot citi colecția.");
            engine.importJson(std::string(std::istreambuf_iterator<char>(input), {}));
        }
        run(engine, file);
    } catch (const EndOfInput&) {
        std::cout << '\n';
    } catch (const fs::filesystem_error&) {
        std::cerr << "Eroare la accesarea colecției. Verifică numele fișierului și permisiunile.\n";
        return 1;
    } catch (const std::exception& error) {
        std::cerr << "Eroare: " << error.what() << '\n';
        return 1;
    }
}
