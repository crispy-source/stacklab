#include "engine.hpp"

#include <algorithm>
#include <array>
#include <limits>
#include <random>
#include <stdexcept>
#include <utility>
#include <unordered_set>

namespace stacklab {
namespace {
constexpr std::array ratings{Rating::Again, Rating::Hard, Rating::Good, Rating::Easy};

void validateTime(Timestamp time) {
    // Rezervăm spațiu pentru următoarea scadență chiar la limita anului 9999.
    if (time < 0 || time > 253402300799LL - 365 * 86400)
        throw std::invalid_argument("Moment în afara intervalului acceptat.");
}
} // namespace

std::string_view name(Rating rating) {
    switch (rating) {
    case Rating::Again: return "Again";
    case Rating::Hard: return "Hard";
    case Rating::Good: return "Good";
    case Rating::Easy: return "Easy";
    }
    throw std::invalid_argument("Evaluare invalidă.");
}

Rating parseRating(std::string_view value) {
    for (auto rating : ratings)
        if (value == name(rating)) return rating;
    throw std::invalid_argument("Evaluare invalidă.");
}

ReviewState ReviewScheduler::next(ReviewState previous, Review review) {
    validateTime(review.at);
    const int d = previous.days;
    if (d < 0 || d > 365) throw std::invalid_argument("Interval invalid.");
    int days;
    switch (review.rating) {
    case Rating::Again: return {0, review.at + 600};
    case Rating::Hard: days = d + 1; break;
    case Rating::Good: days = std::max(2, 2 * d); break;
    case Rating::Easy: days = std::max(4, 3 * d); break;
    default: throw std::invalid_argument("Evaluare invalidă.");
    }
    days = std::min(days, 365);
    return {days, review.at + days * 86400};
}

Id StudySession::current() const {
    if (done()) throw std::logic_error("Nu există un card curent.");
    return remaining.back();
}

Id Engine::allocateId() {
    if (nextId_ == std::numeric_limits<Id>::max())
        throw std::overflow_error("S-au epuizat identificatorii.");
    return nextId_++;
}

Id Engine::addDeck(std::string title) {
    validateText(title);
    const auto id = allocateId();
    decks_.emplace(id, Deck{std::move(title), {}});
    return id;
}

void Engine::renameDeck(Id deck, std::string title) {
    validateText(title);
    if (!decks_.contains(deck)) throw std::invalid_argument("Pachet inexistent.");
    decks_.at(deck).title = std::move(title);
}

void Engine::removeDeck(Id deck) {
    if (!decks_.contains(deck)) throw std::invalid_argument("Pachet inexistent.");
    if (!session_.done() && card(session_.current()).deck == deck) stop();
    for (auto id : decks_.at(deck).cards) cards_.erase(id);
    decks_.erase(deck);
}

void Engine::restore(Id deck, StudySession session) {
    if (!decks_.contains(deck) || (session.done() && session.revealed))
        throw std::invalid_argument("Sesiune invalidă.");
    std::unordered_set<Id> seen;
    for (auto id : session.remaining) {
        if (card(id).deck != deck || !seen.insert(id).second)
            throw std::invalid_argument("Card străin sau repetat în sesiune.");
    }
    session_ = std::move(session);
}

Id Engine::addCard(Id deck, std::string question, std::string answer) {
    if (!decks_.contains(deck)) throw std::invalid_argument("Pachet inexistent.");
    validateText(question);
    validateText(answer);
    const auto id = allocateId();
    cards_.emplace(id, Flashcard{id, deck, std::move(question), std::move(answer), {}, {}});
    decks_.at(deck).cards.push_back(id);
    return id;
}

const Flashcard& Engine::card(Id id) const {
    const auto it = cards_.find(id);
    if (it == cards_.end()) throw std::invalid_argument("Card inexistent.");
    return it->second;
}

void Engine::edit(Id id, std::string question, std::string answer) {
    validateText(question);
    validateText(answer);
    if (!cards_.contains(id)) throw std::invalid_argument("Card inexistent.");
    auto& item = cards_.at(id);
    item.question = std::move(question);
    item.answer = std::move(answer);
    if (!session_.done() && session_.current() == id) session_.revealed = false;
}

void Engine::remove(Id id) {
    auto& deck = decks_.at(card(id).deck);
    std::erase(deck.cards, id);
    if (!session_.done() && session_.current() == id) session_.revealed = false;
    std::erase(session_.remaining, id);
    cards_.erase(id);
}

std::vector<Id> Engine::search(Id deck, std::string_view text,
                               std::optional<Timestamp> dueBy) const {
    if (!decks_.contains(deck)) throw std::invalid_argument("Pachet inexistent.");
    if (dueBy) validateTime(*dueBy);
    std::vector<Id> result;
    for (auto id : decks_.at(deck).cards) {
        const auto& item = card(id);
        if (dueBy && item.state.due > *dueBy) continue;
        if (item.question.find(text) != std::string::npos ||
            item.answer.find(text) != std::string::npos)
            result.push_back(id);
    }
    return result;
}

void Engine::start(Id deck, std::uint32_t seed, std::optional<Timestamp> dueBy) {
    auto ids = search(deck, {}, dueBy);
    std::mt19937 generator(seed);
    std::shuffle(ids.begin(), ids.end(), generator);
    session_ = {std::move(ids), false};
}

const std::string& Engine::reveal() {
    const auto& item = card(session_.current());
    session_.revealed = true;
    return item.answer;
}

void Engine::record(Flashcard& item, Review review) {
    if (!item.history.empty() && review.at < item.history.back().at)
        throw std::invalid_argument("Evaluarea precedă ultima repetare.");
    const auto state = ReviewScheduler::next(item.state, review);
    item.history.push_back(review);
    item.state = state;
}

ReviewState Engine::rate(Rating rating, Timestamp at) {
    if (!session_.revealed) throw std::logic_error("Arată răspunsul înainte de evaluare.");
    auto& item = cards_.at(session_.current());
    record(item, {at, rating});
    session_.remaining.pop_back();
    session_.revealed = false;
    return item.state;
}
} // namespace stacklab
