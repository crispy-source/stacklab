#pragma once

#include <limits>
#include <stdexcept>
#include <nlohmann/json.hpp>

namespace stacklab::wire {
using Json = nlohmann::json;

// get<T>() poate trunchia o valoare numerică. Verificăm înainte de conversie.
template<class T>
T number(const Json& value) {
    if (!value.is_number_unsigned() ||
        value.get<Json::number_unsigned_t>() > static_cast<Json::number_unsigned_t>(std::numeric_limits<T>::max()))
        throw std::invalid_argument("Număr întreg în afara domeniului.");
    return value.get<T>();
}

inline const Json& array(const Json& value) {
    if (!value.is_array()) throw std::invalid_argument("Se așteaptă o listă.");
    return value;
}
} // namespace stacklab::wire
