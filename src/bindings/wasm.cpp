#include "engine.hpp"
#include "json_io.hpp"
#include <emscripten/bind.h>

namespace {
using namespace stacklab;
using wire::Json;
using wire::number;

class BrowserEngine {
    Engine engine;

    Json session() const {
        const auto& study = engine.session();
        Json result{{"remaining", study.remaining.size()}};
        if (!study.done()) {
            const auto& card = engine.card(study.current());
            result["id"] = card.id;
            result["question"] = card.question;
            if (study.revealed) result["answer"] = card.answer;
        }
        return result;
    }

    Json execute(const Json& request) {
        const auto op = request.at("op").get<std::string>();
        auto text = [&](const char* key) { return request.at(key).get<std::string>(); };
        auto id = [&](const char* key) { return number<Id>(request.at(key)); };
        std::optional<Timestamp> due;
        if (request.contains("dueBy")) due = number<Timestamp>(request.at("dueBy"));

        if (op == "addDeck") return engine.addDeck(text("title"));
        if (op == "add") return engine.addCard(id("deck"), text("question"), text("answer"));
        if (op == "order") return engine.session().remaining;
        if (op == "restore") {
            StudySession saved;
            for (const auto& value : wire::array(request.at("order")))
                saved.remaining.push_back(number<Id>(value));
            saved.revealed = request.at("revealed").get<bool>();
            engine.restore(id("deck"), std::move(saved));
            return session();
        }
        if (op == "intervals") {
            const auto state = engine.card(engine.session().current()).state;
            Json result;
            for (auto r : {Rating::Again, Rating::Hard, Rating::Good, Rating::Easy})
                result[std::string(name(r))] = ReviewScheduler::next(state, {0, r}).due;
            return result;
        }
        if (op == "renameDeck") engine.renameDeck(id("deck"), text("title"));
        else if (op == "removeDeck") engine.removeDeck(id("deck"));
        else if (op == "edit") engine.edit(id("id"), text("question"), text("answer"));
        else if (op == "remove") engine.remove(id("id"));
        else if (op == "search") {
            Json rows = Json::array();
            for (auto key : engine.search(id("deck"), request.value("text", ""), due)) {
                const auto& card = engine.card(key);
                rows.push_back({{"id", key}, {"question", card.question}, {"answer", card.answer},
                                {"due", card.state.due}, {"reviews", card.history.size()}});
            }
            return rows;
        } else if (op == "start") {
            engine.start(id("deck"), number<std::uint32_t>(request.at("seed")), due);
            return session();
        } else if (op == "reveal") {
            engine.reveal();
            return session();
        } else if (op == "rate") {
            const auto state = engine.rate(parseRating(text("rating")), number<Timestamp>(request.at("at")));
            auto result = session();
            result["nextDue"] = state.due;
            return result;
        } else if (op == "stop") engine.stop();
        else if (op == "export") return engine.exportJson();
        else if (op == "import") engine.importJson(text("data"));
        else throw std::invalid_argument("Comandă necunoscută.");
        return nullptr;
    }

public:
    std::string call(const std::string& input) {
        try {
            return Json{{"ok", true}, {"value", execute(Json::parse(input))}}.dump();
        } catch (const Json::exception&) {
            return Json{{"ok", false}, {"error", "Comandă JSON invalidă."}}.dump();
        } catch (const std::exception& error) {
            return Json{{"ok", false}, {"error", error.what()}}.dump();
        }
    }
};
} // namespace

EMSCRIPTEN_BINDINGS(stacklab) {
    emscripten::class_<BrowserEngine>("Engine")
        .constructor<>()
        .function("call", &BrowserEngine::call);
}
