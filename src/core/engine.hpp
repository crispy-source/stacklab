#pragma once

#include <cstdint>
#include <map>
#include <optional>
#include <string>
#include <string_view>
#include <unordered_map>
#include <vector>

namespace stacklab {
using Id = std::uint32_t;
using Timestamp = std::int64_t; // secunde UTC de la 1970-01-01

enum class Rating { Again, Hard, Good, Easy };
std::string_view name(Rating rating);
Rating parseRating(std::string_view value);

struct ReviewState {
    int days = 0;
    Timestamp due = 0;
};

struct Review {
    Timestamp at;
    Rating rating;
};

struct Flashcard {
    Id id;
    Id deck;
    std::string question;
    std::string answer;
    ReviewState state;
    std::vector<Review> history;
};

struct Deck {
    std::string title;
    std::vector<Id> cards;
};

struct StudySession {
    std::vector<Id> remaining;
    bool revealed = false;
    bool done() const { return remaining.empty(); }
    Id current() const;
};

class ReviewScheduler {
public:
    static ReviewState next(ReviewState previous, Review review);
};

class Engine {
public:
    Id addDeck(std::string title);
    void renameDeck(Id deck, std::string title);
    void removeDeck(Id deck);
    void restore(Id deck, StudySession session);
    Id addCard(Id deck, std::string question, std::string answer);
    void edit(Id id, std::string question, std::string answer);
    void remove(Id id);

    const std::map<Id, Deck>& decks() const { return decks_; }
    const Flashcard& card(Id id) const;
    std::vector<Id> search(Id deck, std::string_view text = {},
                           std::optional<Timestamp> dueBy = {}) const;

    void start(Id deck, std::uint32_t seed, std::optional<Timestamp> dueBy = {});
    const StudySession& session() const { return session_; }
    const std::string& reveal();
    ReviewState rate(Rating rating, Timestamp at);
    void stop() { session_ = {}; }

    std::string exportJson() const;
    void importJson(std::string_view data);

private:
    Id nextId_ = 1;
    std::map<Id, Deck> decks_;
    std::unordered_map<Id, Flashcard> cards_;
    StudySession session_;

    Id allocateId();
    static void validateText(const std::string& value);
    static void record(Flashcard& card, Review review);
};
} // namespace stacklab
