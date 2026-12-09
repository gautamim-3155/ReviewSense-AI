
import re

ASPECT_KEYWORDS = {
    "camera": ["camera", "photo", "photos", "picture", "pictures", "selfie"],
    "battery": ["battery", "battery life", "charging", "charge", "backup"],
    "display": ["display", "screen", "brightness", "resolution", "touchscreen"],
    "performance": ["performance", "speed", "processor", "lag", "lagging", "freezing"],
    "design": ["design", "appearance", "build quality", "material"],
    "price": ["price", "cost", "value for money", "worth"],
    "delivery": ["delivery", "shipping", "packaging"],
    "customer_service": ["customer support", "customer service", "support team", "staff"]
}

POSITIVE_WORDS = {
    "amazing", "excellent", "great", "good", "fantastic",
    "beautiful", "perfect", "love", "smooth", "fast",
    "wonderful", "awesome", "superb", "impressive",
    "reliable", "comfortable", "best", "clear", "quick"
}

NEGATIVE_WORDS = {
    "bad", "terrible", "poor", "worst", "awful",
    "disappointing", "slow", "broken", "damaged",
    "hate", "horrible", "useless", "drains",
    "freezing", "crashing", "uncomfortable",
    "expensive", "frustrating"
}

NEGATION_WORDS = {
    "not", "never", "no", "hardly", "isn't",
    "wasn't", "doesn't", "don't", "can't"
}

CONTRAST_WORDS = {"but", "however", "although", "whereas"}


def split_sentences(text):
    return re.split(r"(?<=[.!?])\s+", text.strip())


def split_contrast(sentence):
    pattern = r"\b(but|however|although|whereas)\b"
    parts = re.split(pattern, sentence, flags=re.IGNORECASE)

    clauses = []
    for part in parts:
        if part.lower() not in CONTRAST_WORDS and part.strip():
            clauses.append(part.strip())

    return clauses


def find_aspects(text):
    found = []

    for aspect, keywords in ASPECT_KEYWORDS.items():
        for keyword in keywords:
            pattern = rf"\b{re.escape(keyword)}\b"

            if re.search(pattern, text, flags=re.IGNORECASE):
                found.append(aspect)
                break

    return found


def classify_clause(clause, aspect):
    words = re.findall(r"\b[\w']+\b", clause.lower())

    # Ignore aspect keywords when identifying opinion words.
    aspect_words = set()

    for keyword in ASPECT_KEYWORDS[aspect]:
        aspect_words.update(keyword.lower().split())

    positive = 0
    negative = 0

    for index, word in enumerate(words):
        if word in aspect_words:
            continue

        negated = any(
            previous in NEGATION_WORDS
            for previous in words[max(0, index - 3):index]
        )

        if word in POSITIVE_WORDS:
            if negated:
                negative += 1
            else:
                positive += 1

        elif word in NEGATIVE_WORDS:
            if negated:
                positive += 1
            else:
                negative += 1

    if positive > negative:
        return "positive"

    if negative > positive:
        return "negative"

    return "neutral"


def analyze_aspects(review_text):
    results = []

    for sentence in split_sentences(review_text):
        clauses = split_contrast(sentence)

        for clause in clauses:
            aspects = find_aspects(clause)

            for aspect in aspects:
                sentiment = classify_clause(clause, aspect)

                results.append({
                    "aspect": aspect,
                    "sentiment": sentiment,
                    "evidence": clause
                })

    return results
