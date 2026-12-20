#include "engine.hpp"
#include "json_io.hpp"

#include <algorithm>
#include <fstream>
#include <iostream>
#include <iterator>
#include <limits>
#include <stdexcept>

namespace {
using namespace stacklab;

void check(bool condition, const char* message) {
    if (!condition) throw std::runtime_error(message);
}
#define CHECK(...) check((__VA_ARGS__), #__VA_ARGS__)

template<class Action>
void rejects(Action action) {
    try { action(); }
    catch (const std::logic_error&) { return; }
    throw std::runtime_error("Operația trebuia respinsă");
}

struct Fixture {
    Engine engine;
    Id deck = engine.addDeck("C++");
};

void empty() {
    Fixture f;
    CHECK(f.engine.search(f.deck).empty());
    f.engine.start(f.deck, 0);
    CHECK(f.engine.session().done());
    rejects([&] { f.engine.session().current(); });
    rejects([&] { f.engine.reveal(); });
    rejects([&] { f.engine.rate(Rating::Easy, 1); });
    Engine blank;
    blank.importJson(blank.exportJson());
    CHECK(blank.decks().empty());
}

void crud() {
    Fixture f;
    auto& e = f.engine;
    Id a = e.addCard(f.deck, "Duplicat", "Primul");
    Id b = e.addCard(f.deck, "Duplicat", "Alt răspuns");
    Id second = e.addDeck("STL");
    Id c = e.addCard(second, "Duplicat", "Separat");
    CHECK(a != b && b != c && c != a);
    CHECK(e.search(f.deck, "Duplicat") == std::vector<Id>{a, b});
    CHECK(e.search(second) == std::vector<Id>{c});
    e.edit(a, "Nou", "Răspuns nou");
    CHECK(e.card(a).id == a && e.card(a).answer == "Răspuns nou");
    CHECK(e.search(f.deck, "Duplicat") == std::vector<Id>{b});
    rejects([&] { e.edit(a, " ", "test"); });
    CHECK(e.card(a).question == "Nou");
    rejects([&] { e.addCard(0, "Q", "A"); });
    rejects([&] { e.search(42); });
    rejects([&] { e.remove(0); });
    rejects([&] { e.edit(42, "a", "b"); });
    rejects([&] { e.card(second); });
}

void resume() {
    Fixture f;
    auto& e = f.engine;
    Id a = e.addCard(f.deck, "A", "B");
    Id b = e.addCard(f.deck, "C", "D");
    Id other = e.addDeck("Altul");
    e.renameDeck(f.deck, "C++20");
    CHECK(e.decks().at(f.deck).title == "C++20");
    e.restore(f.deck, {{a, b}, true});
    rejects([&] { e.restore(other, {{b}, false}); });
    rejects([&] { e.restore(f.deck, {{a, a}, false}); });
    rejects([&] { e.restore(f.deck, {{}, true}); });
    CHECK(e.session().current() == b);
    e.rate(Rating::Good, 20);
    CHECK(e.session().current() == a);
    e.removeDeck(f.deck);
    CHECK(e.session().done() && e.decks().size() == 1);
    rejects([&] { e.card(a); });
    rejects([&] { e.removeDeck(f.deck); });
}

void removal() {
    for (std::size_t pos : {0U, 1U, 2U}) {
        Fixture f;
        auto& e = f.engine;
        for (auto q : {"A", "B", "C"}) e.addCard(f.deck, q, "text");
        auto ids = e.search(f.deck);
        Id id = ids[pos];
        e.remove(id);
        std::erase(ids, id);
        CHECK(e.search(f.deck) == ids);
        rejects([&] { e.remove(id); });
        CHECK(e.addCard(f.deck, "D", "a") > id);
    }
}

void unicode() {
    Fixture f;
    Id id = f.engine.addCard(f.deck, "  Ce înseamnă „șir”?  ", "Un șir de caractere.\nĂâîșț");
    CHECK(f.engine.search(f.deck, "Ăâîșț") == std::vector<Id>{id});
    CHECK(f.engine.search(f.deck, "  Ce în") == std::vector<Id>{id});
    rejects([&] { f.engine.addDeck(" \t "); });
    rejects([&] { f.engine.addCard(f.deck, "Q", ""); });
    rejects([&] { f.engine.addCard(f.deck, "Q", "\xFF"); });
    f.engine.importJson(f.engine.exportJson());
    CHECK(f.engine.card(id).answer == "Un șir de caractere.\nĂâîșț");
}

void randomOrder() {
    Fixture f;
    auto& e = f.engine;
    for (int i = 0; i < 50; ++i) e.addCard(f.deck, std::to_string(i), "r");
    const auto ids = e.search(f.deck);
    for (auto seed : {0U, 1U, 42U, std::numeric_limits<std::uint32_t>::max()}) {
        e.start(f.deck, seed);
        auto order = e.session().remaining;
        e.start(f.deck, seed);
        CHECK(e.session().remaining == order);
        std::sort(order.begin(), order.end());
        CHECK(ids == order);
    }
}

void scheduler() {
    const auto next = [](int d, Rating r) { return ReviewScheduler::next({d, 0}, {100, r}); };
    CHECK(next(10, Rating::Again).due == 700);
    CHECK(next(10, Rating::Again).days == 0);
    CHECK(next(0, Rating::Hard).due == 86500);
    CHECK(next(0, Rating::Good).days == 2);
    CHECK(next(0, Rating::Easy).days == 4);
    CHECK(next(5, Rating::Hard).days == 6);
    CHECK(next(5, Rating::Good).days == 10);
    CHECK(next(5, Rating::Easy).days == 15);
    CHECK(next(150, Rating::Easy).days == 365);
    rejects([] { ReviewScheduler::next({}, {-1, Rating::Good}); });
    rejects([] { ReviewScheduler::next({}, {std::numeric_limits<Timestamp>::max(), Rating::Easy}); });
}

void sessions() {
    Fixture f;
    auto& e = f.engine;
    Id a = e.addCard(f.deck, "Q", "A");
    e.start(f.deck, 0, 0);
    CHECK(e.session().current() == a);
    rejects([&] { e.rate(Rating::Good, 50); });
    CHECK(e.reveal() == "A");
    e.edit(a, "Q", "B");
    CHECK(!e.session().revealed && e.reveal() == "B");
    CHECK(e.rate(Rating::Again, 50).due == 650);
    CHECK(e.session().done());
    rejects([&] { e.rate(Rating::Good, 51); });
    CHECK(e.search(f.deck, "", 649).empty());
    CHECK(e.search(f.deck, "", 650) == std::vector<Id>{a});
    e.start(f.deck, 1, 649);
    CHECK(e.session().done());
    e.start(f.deck, 1);
    e.reveal();
    rejects([&] { e.rate(Rating::Hard, 49); });
    CHECK(e.card(a).history.size() == 1 && e.session().revealed);
    e.rate(Rating::Good, 650);
    e.addCard(f.deck, "Q2", "A2");
    e.start(f.deck, 42);
    e.reveal();
    e.remove(e.session().current());
    CHECK(!e.session().revealed && e.session().remaining.size() == 1);
    e.reveal();
    e.rate(Rating::Easy, 1000);
    CHECK(e.session().done());
}

std::string fixture() {
    std::ifstream input("v1.json");
    CHECK(input.good());
    return {std::istreambuf_iterator<char>(input), {}};
}

void persistence() {
    Engine e;
    e.importJson(fixture());
    CHECK(e.card(3).state.days == 6 && e.card(3).state.due == 200000 + 6 * 86400);
    CHECK(e.card(3).history.size() == 2);
    CHECK(e.addDeck("Test") == 10);
    const auto last = e.addCard(1, "A", "B");
    e.remove(last);
    e.start(1, 5);
    e.importJson(e.exportJson());
    CHECK(e.session().done());
    CHECK(e.addCard(1, "C", "D") == last + 1);
    Engine copy;
    copy.importJson(e.exportJson());
    CHECK(e.exportJson() == copy.exportJson());
}

void invalid() {
    Engine e;
    e.importJson(fixture());
    e.start(1, 12);
    const auto before = e.exportJson();
    const auto reject = [&](const std::string& data) {
        rejects([&] { e.importJson(data); });
        CHECK(e.exportJson() == before && e.session().current() == 3);
    };
    for (auto data : {"{", "[]", "null", "{}", "random", "3.14"}) reject(data);
    auto doc = wire::Json::parse(before);
    for (auto key : {"version", "nextId", "decks"}) {
        auto wrong = doc;
        wrong.erase(key);
        reject(wrong.dump());
    }
    for (auto value : {"2", "1.0", "true", "-1", "4294967297"}) {
        auto wrong = doc;
        wrong["version"] = wire::Json::parse(value);
        reject(wrong.dump());
    }
    auto& card = doc["decks"][0]["cards"][0];
    for (auto id : {0, 1, 10, -3}) {
        card["id"] = id;
        reject(doc.dump());
    }
    card["id"] = 3;
    card["history"][1]["at"] = 10;
    reject(doc.dump());
    card["history"][1]["at"] = 5000;
    card["history"][0]["rating"] = "Fine";
    reject(doc.dump());
    card["history"] = nullptr;
    reject(doc.dump());
    card["history"] = wire::Json::array();
    auto duplicate = card;
    doc["decks"][0]["cards"].push_back(duplicate);
    reject(doc.dump());
}
} // namespace

int main(int argc, char** argv) {
    const std::map<std::string, void(*)()> tests{
        {"resume", resume}, {"empty", empty}, {"crud", crud}, {"removal", removal}, {"unicode", unicode},
        {"random", randomOrder}, {"scheduler", scheduler}, {"sessions", sessions},
        {"persistence", persistence}, {"invalid", invalid}
    };
    if (argc != 2) return 2;
    try { tests.at(argv[1])(); }
    catch (const std::exception& e) {
        std::cerr << e.what() << '\n';
        return 1;
    }
}
