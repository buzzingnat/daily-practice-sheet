import * as d3 from 'd3';
import { QuadrantExercise, QuadrantContext } from '../../worksheet/worksheet-layout';
import { getMessages } from '../../text/messages';
import { CHOICE_FONT_SIZE, drawAnswerChoices, measureChoiceText, pickAnswerChoices } from './answer-choices';
import { drawAnswerLine } from './answer-line';
import { COLOR_BLACK, COLOR_LIGHT_GREY, COLOR_MEDIUM_GREY, COLOR_WHITE, EXERCISE_TITLE_FONT } from '../../constants';
import { createAsiaSidePolygon, createEuropeSidePolygon, createUralBoundaryLine } from './europe-asia-boundary';
import { getRegionMapData, RegionCountry } from './region-map-data';
import { createRegionProjection, getMapBox } from './region-views';
import { PopulatedRegion, RandomSource } from '../../types';

const HIGHLIGHT_FILL = COLOR_MEDIUM_GREY;
const OUTLINE_STROKE = COLOR_BLACK;
const SURROUNDING_FILL = COLOR_LIGHT_GREY;
const HORIZON_STROKE = COLOR_LIGHT_GREY;
const BACKGROUND_FILL = COLOR_WHITE;

// These two have so few countries that their longest names cannot be kept apart, so the row is set smaller
const SMALL_CHOICE_REGIONS: readonly PopulatedRegion[] = ['North America', 'Oceania'];
const SMALL_CHOICE_FONT_SIZE = 9;

/**
 * Everyone who may be asked about in this region. Throws if the map data has
 * not been loaded, because an empty list would fail more quietly and more confusingly.
 */
export function listRegionTargets(region: PopulatedRegion): RegionCountry[] {
    const targets = getRegionMapData().targetsByRegion.get(region);
    if (!targets) {
        throw new Error(`No targets are known for ${region}.`);
    }
    return targets;
}

/**
 * Builds a "name this country" quadrant: an orthographic view of one region,
 * every country outlined, the target shaded. Russia straddles the Urals, so in
 * the Europe and Asia views it is shaded on that view's side of the line only,
 * and the line itself is drawn across it. The wrong answers beside the target come
 * from the same region, picked here, once, so the worksheet and its key agree.
 */
export function createRegionMapExercise(
    region: PopulatedRegion,
    targetIdentifier: string,
    random: RandomSource = Math.random
): QuadrantExercise {
    const mapData = getRegionMapData();
    const regionTargets = listRegionTargets(region);
    const target = regionTargets.find((candidate) => candidate.identifier === targetIdentifier);
    if (!target) {
        throw new Error(`${targetIdentifier} is not a target in the ${region} view.`);
    }

    const drawing = mapData.drawingsByRegion.get(region);
    if (!drawing) {
        throw new Error(`No drawing is known for ${region}.`);
    }

    const otherNames = regionTargets
        .filter((candidate) => candidate.identifier !== targetIdentifier)
        .map((candidate) => candidate.name);
    const choiceFontSize = SMALL_CHOICE_REGIONS.includes(region) ? SMALL_CHOICE_FONT_SIZE : CHOICE_FONT_SIZE;
    const choices = pickAnswerChoices(target.name, otherNames, choiceFontSize, measureChoiceText, random);

    const isRussiaSplitView = region === 'Europe' || region === 'Asia';
    const russiaSide = region === 'Europe' ? createEuropeSidePolygon() : createAsiaSidePolygon();
    const uralLine = createUralBoundaryLine();

    // One drawing routine serves both sheets; the answer sheet writes the answer on the response line
    const draw = (quadrantContext: QuadrantContext, showAnswers: boolean): void => {
        const { context, width, height } = quadrantContext;

        // Title text, placed where every other module puts theirs
        context.fillStyle = COLOR_BLACK;
        context.font = EXERCISE_TITLE_FONT;
        context.textBaseline = 'top';
        context.textAlign = 'left';
        context.fillText(getMessages().exerciseTitles.countries, 15, 12);

        const box = getMapBox(width, height);
        const projection = createRegionProjection(region, width, height);
        const path = d3.geoPath(projection, context);

        // Neighbours spill over the edge of the globe; the box keeps them off the title
        context.save();
        context.beginPath();
        context.rect(box.left, box.top, box.right - box.left, box.bottom - box.top);
        context.clip();

        context.lineCap = 'round';
        context.lineJoin = 'round';

        // The edge of the globe, so the land has somewhere to end
        context.strokeStyle = HORIZON_STROKE;
        context.lineWidth = 0.75;
        context.beginPath();
        path({ type: 'Sphere' });
        context.stroke();

        // Foreign land is a quiet grey. In the Europe and Asia views that includes the
        // whole of Russia, which is then wiped white on the side the view belongs to.
        context.fillStyle = SURROUNDING_FILL;
        context.beginPath();
        path(drawing.surroundingLand);
        context.fill();

        if (isRussiaSplitView) {
            context.save();
            context.fillStyle = BACKGROUND_FILL;
            context.beginPath();
            path(russiaSide);
            context.clip('evenodd');
            context.beginPath();
            path(mapData.russia.feature);
            context.fill();
            context.restore();
        }

        // The target comes before the outlines, so no outline is ever painted over
        context.fillStyle = HIGHLIGHT_FILL;
        if (isRussiaSplitView && target.identifier === mapData.russia.identifier) {
            context.save();
            context.beginPath();
            path(russiaSide);
            context.clip('evenodd');
            context.beginPath();
            path(target.feature);
            context.fill();
            context.restore();
        } else {
            context.beginPath();
            path(target.feature);
            context.fill();
        }

        context.strokeStyle = OUTLINE_STROKE;
        context.lineWidth = 0.75;
        context.beginPath();
        path(drawing.borders);
        context.stroke();

        if (isRussiaSplitView) {
            // Russia's borders with foreign land count only on its own side of the Urals
            context.save();
            context.beginPath();
            path(russiaSide);
            context.clip('evenodd');
            context.beginPath();
            path(drawing.clippedRussianBorders);
            context.stroke();
            context.restore();

            // Clipped to Russia, so the line shows only where it has a country to divide
            context.save();
            context.beginPath();
            path(mapData.russia.feature);
            context.clip();
            context.beginPath();
            path(uralLine);
            context.stroke();
            context.restore();
        }

        context.restore();

        context.strokeStyle = OUTLINE_STROKE;
        context.lineWidth = 1;
        context.strokeRect(box.left, box.top, box.right - box.left, box.bottom - box.top);

        drawAnswerChoices(context, width, height, choices, showAnswers);

        // Labeled response line
        drawAnswerLine(context, width, height, getMessages().worksheet.countryAnswerLabel, showAnswers ? target.name : undefined);
    };

    return {
        render(quadrantContext: QuadrantContext): void {
            draw(quadrantContext, false);
        },
        renderAnswers(quadrantContext: QuadrantContext): void {
            draw(quadrantContext, true);
        }
    };
}
