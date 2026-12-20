#include "engine.hpp"
#include "json_io.hpp"

#include <unordered_set>
#include <utility>

namespace stacklab {
using wire::Json;
using wire::number;

void Engine::validateText(const std::string& value) {
    if (value.find_first_not_of(" \t\r\n\v\f") == std::string::npos)
        throw std::invalid_argument("Textul nu poate fi gol.");
    try {
        // Verifică UTF-8 inclusiv pentru intrările din terminal.
        (void)Json(value).dump();
    } catch (const Json::exception&) {
        throw std::invalid_argument("Text UTF-8 invalid.");
    }
}

std::string Engine::exportJson() const {
    Json decks = Json::array();
    for (const auto& [id, deck] : decks_) {
        Json cards = Json::array();
        for (auto key : deck.cards) {
            const auto& item = card(key);
            Json history = Json::array();
            for (auto review : item.history)
                history.push_back({{"at", review.at}, {"rating", name(review.rating)}});
            cards.push_back({{"id", key}, {"question", item.question}, {"answer", item.answer},
                             {"history", std::move(history)}});
        }
        decks.push_back({{"id", id}, {"title", deck.title}, {"cards", std::move(cards)}});
    }
    return Json{{"version", 1}, {"nextId", nextId_}, {"decks", std::move(decks)}}.dump();
}

void Engine::importJson(std::string_view data) {
    Engine loaded;
    try {
        const auto root = Json::parse(data);
        if (number<unsigned>(root.at("version")) != 1)
            throw std::invalid_argument("Versiune JSON incompatibilă.");
        loaded.nextId_ = number<Id>(root.at("nextId"));
        if (!loaded.nextId_) throw std::invalid_argument("Contor ID invalid.");
        std::unordered_set<Id> used;
        auto readId = [&](const Json& object) {
            const Id id = number<Id>(object.at("id"));
            if (!id || id >= loaded.nextId_ || !used.insert(id).second)
                throw std::invalid_argument("ID invalid sau duplicat.");
            return id;
        };
        for (const auto& source : wire::array(root.at("decks"))) {
            const Id deckId = readId(source);
            Deck deck{source.at("title").get<std::string>(), {}};
            validateText(deck.title);
            for (const auto& entry : wire::array(source.at("cards"))) {
                const Id id = readId(entry);
                Flashcard item{id, deckId, entry.at("question").get<std::string>(),
                               entry.at("answer").get<std::string>(), {}, {}};
                validateText(item.question);
                validateText(item.answer);
                for (const auto& event : wire::array(entry.at("history"))) {
                    record(item, {number<Timestamp>(event.at("at")),
                                  parseRating(event.at("rating").get<std::string>())});
                }
                loaded.cards_.emplace(id, std::move(item));
                deck.cards.push_back(id);
            }
            loaded.decks_.emplace(deckId, std::move(deck));
        }
    } catch (const Json::exception&) {
        throw std::invalid_argument("Document JSON invalid sau incomplet.");
    }
    // Inclusiv sesiunea curentă rămâne intactă dacă validarea a eșuat.
    *this = std::move(loaded);
}
} // namespace stacklab
