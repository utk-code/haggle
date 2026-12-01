from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

questions = [
    "how to apply", "admission process",
    "college fees", "course cost",
    "college timing", "when does college open"
]
intents = ["admission", "admission", "fees", "fees", "timing", "timing"]
answers = {
    "admission": "Contact the admission office.",
    "fees": "Contact the accounts department.",
    "timing": "College timing is 9 AM to 5 PM."
}
cv = CountVectorizer()
X = cv.fit_transform(questions)
model = MultinomialNB()
model.fit(X, intents)

while True:
    msg = input("You: ").lower()
    if msg == "exit":
        break
    for key in answers:
        if key in msg:
            print("Keyword Bot:", answers[key])
            break
    else:
        x = cv.transform([msg])
        intent = model.predict(x)[0]
        print("Intent Bot:", answers[intent])
