import os
import torch
from datasets import load_dataset
from transformers import AutoImageProcessor, AutoModelForImageClassification, TrainingArguments, Trainer
from torchvision.transforms import RandomResizedCrop, Compose, Normalize, ToTensor
import numpy as np
import evaluate

# ── CONFIG ──
MODEL_NAME = "microsoft/resnet-18"  # Efficient CNN architecture
DATASET_NAME = "Subh775/Rice-Disease-Classification-Dataset" # High quality food grain data
OUTPUT_DIR = "./grain_disease_model"

def train():
    print(f"🚀 Starting Hugging Face CNN Training for Food Grains...")
    print(f"📦 Dataset: {DATASET_NAME}")
    
    # 1. Load Dataset from Hugging Face
    dataset = load_dataset(DATASET_NAME)
    
    # Create label mapping
    labels = dataset["train"].features["label"].names
    label2id, id2label = dict(), dict()
    for i, label in enumerate(labels):
        label2id[label] = str(i)
        id2label[str(i)] = label

    # 2. Preprocessing
    image_processor = AutoImageProcessor.from_pretrained(MODEL_NAME)
    
    size = (
        image_processor.size["shortest_edge"]
        if "shortest_edge" in image_processor.size
        else (image_processor.size["height"], image_processor.size["width"])
    )
    
    _normalize = Normalize(mean=image_processor.image_mean, std=image_processor.image_std)
    _transforms = Compose([RandomResizedCrop(size), ToTensor(), _normalize])

    def transforms(examples):
        examples["pixel_values"] = [_transforms(img.convert("RGB")) for img in examples["image"]]
        del examples["image"]
        return examples

    dataset = dataset.with_transform(transforms)

    # 3. Model Initialization
    model = AutoModelForImageClassification.from_pretrained(
        MODEL_NAME,
        num_labels=len(labels),
        id2label=id2label,
        label2id=label2id,
        ignore_mismatched_sizes=True
    )

    # 4. Metrics
    accuracy = evaluate.load("accuracy")
    def compute_metrics(eval_pred):
        predictions, labels = eval_pred
        predictions = np.argmax(predictions, axis=1)
        return accuracy.compute(predictions=predictions, references=labels)

    # 5. Training Arguments
    training_args = TrainingArguments(
        output_dir=OUTPUT_DIR,
        remove_unused_columns=False,
        evaluation_strategy="epoch",
        save_strategy="epoch",
        learning_rate=5e-5,
        per_device_train_batch_size=16,
        gradient_accumulation_steps=4,
        per_device_eval_batch_size=16,
        num_train_epochs=3,
        warmup_ratio=0.1,
        logging_steps=10,
        load_best_model_at_end=True,
        metric_for_best_model="accuracy",
        push_to_hub=False,
    )

    # 6. Trainer
    trainer = Trainer(
        model=model,
        args=training_args,
        data_collator=lambda x: {"pixel_values": torch.stack([i["pixel_values"] for i in x]), "labels": torch.tensor([i["label"] for i in x])},
        train_dataset=dataset["train"],
        eval_dataset=dataset["test"] if "test" in dataset else dataset["train"],
        tokenizer=image_processor,
        compute_metrics=compute_metrics,
    )

    # 7. Execute Training
    print("🧠 Training CNN with transfer learning...")
    trainer.train()
    
    # 8. Save
    trainer.save_model(OUTPUT_DIR)
    image_processor.save_pretrained(OUTPUT_DIR)
    print(f"✨ SUCCESS! Grain Disease Model saved to {OUTPUT_DIR}")

if __name__ == "__main__":
    train()
